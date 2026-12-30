/**
 * Host half of the Skill Manager bundle.
 *
 * Owns a runtime skill provider for managed packs, wraps the skill registry so
 * per-session selections apply to every provider, and exposes an owner-only
 * HTTP API for the Skills panel and composer control to call.
 */
import { existsSync, mkdtempSync, realpathSync, rmSync, statSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import {
  discoverSkills, pathIsInside, readSkillFile, resolveProjectRoot, removePack, copyPack,
} from './lib/skills.js'
import {
  SkillStore, normalizeSessionSelection, normalizeWorkspaceSelection,
} from './lib/store.js'

const ROUTE = '/api/skill-manager'
const STATE_KEY = Symbol.for('@kakoyo/dsh-skill-manager/hook-state')
const HOOK_KEY = Symbol.for('@kakoyo/dsh-skill-manager/registry-hook')
const PROVIDER_NAME = 'skill-manager'
const MAX_BODY_BYTES = 1024 * 1024
const execFileAsync = promisify(execFile)

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function dshHome() {
  const fromEnv = process.env.DSH_HOME
  return typeof fromEnv === 'string' && fromEnv.trim() !== '' ? fromEnv : join(homedir(), '.dsh')
}

function agentsHome() {
  const fromEnv = process.env.DSH_AGENTS_HOME
  return typeof fromEnv === 'string' && fromEnv.trim() !== '' ? fromEnv : join(homedir(), '.agents')
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(body)
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message })
}

function readJsonBody(req) {
  return new Promise((resolvePromise, reject) => {
    let settled = false
    let size = 0
    const chunks = []
    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }
    req.on('data', (chunk) => {
      if (settled) return
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      size += buffer.length
      if (size > MAX_BODY_BYTES) {
        fail(new RequestError(413, 'request body is too large'))
        req.resume()
        return
      }
      chunks.push(buffer)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      const raw = Buffer.concat(chunks).toString('utf8')
      if (raw.trim() === '') {
        resolvePromise({})
        return
      }
      try {
        const value = JSON.parse(raw)
        if (value === null || typeof value !== 'object' || Array.isArray(value)) {
          reject(new RequestError(400, 'request body must be a JSON object'))
          return
        }
        resolvePromise(value)
      } catch {
        reject(new RequestError(400, 'request body must be valid JSON'))
      }
    })
    req.on('error', fail)
  })
}

function requireOwner(res, peer) {
  if (peer && peer.principal && peer.principal.kind === 'owner') return true
  sendError(res, 403, 'owner access required')
  return false
}

function requireJson(req, res) {
  const essence = String(req.headers['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
  if (essence === 'application/json') return true
  sendError(res, 415, 'content-type must be application/json')
  return false
}

function sendMethodNotAllowed(res, allowed) {
  sendError(res, 405, `method not allowed; allowed: ${allowed.join(', ')}`)
}

function normalizeGitUrl(input) {
  let url = input.trim()
  if (url.startsWith('github:')) url = `https://github.com/${url.slice('github:'.length)}.git`
  if (url.startsWith('-') || url === '') throw new RequestError(400, 'invalid git URL')
  if (!/^(https?:\/\/|ssh:\/\/|git:\/\/|file:\/\/|git@)/.test(url)) {
    throw new RequestError(400, 'git URL must start with https://, http://, ssh://, git://, file://, or git@')
  }
  return url
}

/**
 * Resolve a local or Git install source into a filesystem directory.
 * @param {object} body - request with path or gitUrl/gitRef/gitSubdir.
 * @returns {Promise<{sourcePath: string, origin: object, cleanup: () => void}>} resolved source.
 */
async function prepareInstallSource(body) {
  const gitInput = typeof body.gitUrl === 'string' ? body.gitUrl.trim() : ''
  if (gitInput !== '') {
    const url = normalizeGitUrl(gitInput)
    const ref = typeof body.gitRef === 'string' && body.gitRef.trim() !== '' ? body.gitRef.trim() : undefined
    const subdir = typeof body.gitSubdir === 'string' && body.gitSubdir.trim() !== '' ? body.gitSubdir.trim() : undefined
    const tempRoot = mkdtempSync(join(tmpdir(), 'dsh-skill-manager-git-'))
    const repoDir = join(tempRoot, 'repo')
    const cleanup = () => {
      try { rmSync(tempRoot, { recursive: true, force: true }) } catch { /* ignore */ }
    }
    const gitOptions = {
      timeout: 120000,
      maxBuffer: 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    }
    try {
      await execFileAsync('git', ['clone', '--depth', '1', '--', url, repoDir], gitOptions)
      if (ref !== undefined) {
        await execFileAsync('git', ['-C', repoDir, 'fetch', '--depth', '1', 'origin', ref], gitOptions)
        await execFileAsync('git', ['-C', repoDir, 'checkout', '--detach', 'FETCH_HEAD'], gitOptions)
      }
    } catch (error) {
      cleanup()
      const detail = error?.stderr || error?.message || String(error)
      throw new RequestError(400, `git clone failed: ${String(detail).trim().slice(0, 1000)}`)
    }
    let sourcePath = repoDir
    if (subdir !== undefined) {
      if (subdir.startsWith('/') || subdir.split(/[\\/]/).some(part => part === '..')) {
        cleanup()
        throw new RequestError(400, 'git subdirectory must be relative and must not contain ".."')
      }
      sourcePath = resolve(repoDir, subdir)
      let realRepo
      let realSource
      try {
        realRepo = realpathSync(repoDir)
        realSource = realpathSync(sourcePath)
      } catch {
        cleanup()
        throw new RequestError(400, `git subdirectory not found: ${subdir}`)
      }
      if (!pathIsInside(realRepo, realSource)) {
        cleanup()
        throw new RequestError(400, 'git subdirectory escapes the repository')
      }
      sourcePath = realSource
    }
    return {
      sourcePath,
      origin: { kind: 'git', url, ...(ref === undefined ? {} : { ref }), ...(subdir === undefined ? {} : { subdir }) },
      cleanup,
    }
  }
  const sourceInput = typeof body.path === 'string' ? body.path.trim() : ''
  if (sourceInput === '') throw new RequestError(400, 'path or gitUrl is required')
  const absolute = resolve(sourceInput.replace(/^~(?=$|\/)/, homedir()))
  return { sourcePath: absolute, origin: { kind: 'local', path: absolute }, cleanup: () => {} }
}

function agentFromScope(scope) {
  if (scope === null || typeof scope !== 'object') return undefined
  const session = scope.session
  if (session !== null && typeof session === 'object' && typeof session.id === 'string') return scope
  return undefined
}

function sessionChainFromAgent(ctx, agent) {
  const ids = []
  const seen = new Set()
  let session = agent?.session
  while (session !== null && session !== undefined && typeof session.id === 'string' && !seen.has(session.id)) {
    seen.add(session.id)
    ids.push(session.id)
    const header = session.header
    if (header?.origin === 'subagent' && typeof header.parentSession === 'string') {
      const parent = ctx.get('agents')?.get(header.parentSession)
      if (parent?.session !== undefined) {
        session = parent.session
        continue
      }
    }
    break
  }
  return ids
}

function workspaceIdForSessions(ctx, sessionIds) {
  const registry = ctx.get('workspaceRegistry')
  if (registry === undefined) return undefined
  for (const sessionId of sessionIds) {
    const workspace = registry.resolveBySession(sessionId)
    if (workspace !== undefined) return workspace.id
  }
  return undefined
}

function workspaceByPath(ctx, cwd) {
  const registry = ctx.get('workspaceRegistry')
  if (registry === undefined || typeof cwd !== 'string' || cwd === '') return undefined
  const target = resolve(cwd)
  let best
  for (const workspace of registry.list()) {
    const environment = registry.environments.get(workspace.defaultEnvironmentId)
    if (environment === undefined) continue
    for (const resource of environment.resources) {
      if (resource.kind !== 'dir') continue
      const root = resolve(resource.path)
      if (target === root || target.startsWith(`${root}${sep}`)) {
        if (best === undefined || root.length > best.length) best = root
        break
      }
    }
  }
  if (best === undefined) return undefined
  for (const workspace of registry.list()) {
    const environment = registry.environments.get(workspace.defaultEnvironmentId)
    if (environment?.resources.some(resource => resource.kind === 'dir' && resolve(resource.path) === best)) {
      return workspace.id
    }
  }
  return undefined
}

function workspaceMainDirectory(ctx, workspaceId) {
  const registry = ctx.get('workspaceRegistry')
  if (registry === undefined || typeof workspaceId !== 'string') return undefined
  const workspace = registry.get(workspaceId)
  if (workspace === undefined) return undefined
  try {
    return registry.environments.mainDirectory(workspace.defaultEnvironmentId)
  } catch {
    return undefined
  }
}

function lookupContext(ctx, options) {
  const agent = agentFromScope(options?.scope)
  if (agent !== undefined) {
    const sessionIds = sessionChainFromAgent(ctx, agent)
    return {
      agent,
      sessionIds,
      workspaceId: workspaceIdForSessions(ctx, sessionIds),
      cwd: options?.cwd ?? agent.session.header?.cwd,
    }
  }
  const cwd = options?.cwd
  return {
    agent: undefined,
    sessionIds: [],
    workspaceId: workspaceByPath(ctx, cwd),
    cwd,
  }
}

function rankForScope(scope) {
  if (scope === 'project') return 210
  if (scope === 'workspace') return 350
  return 450
}

function entryApplies(entry, context) {
  if (entry.scope === 'workspace') {
    return context.workspaceId !== undefined && entry.workspaceId === context.workspaceId
  }
  if (entry.scope === 'project') {
    if (typeof context.cwd !== 'string' || context.cwd === '') return false
    return entry.projectPath === resolveProjectRoot(context.cwd)
  }
  return true
}

function selectionAllows(store, ctx, agent, name) {
  const sessionIds = sessionChainFromAgent(ctx, agent)
  const workspaceId = workspaceIdForSessions(ctx, sessionIds)
  const effective = store.effectiveSelection(sessionIds, workspaceId)
  if (effective.mode === 'all') return true
  return effective.skills.includes(name)
}

function installRegistryHook(ctx) {
  const skills = ctx.skills
  if (skills === undefined) return undefined
  const proto = Object.getPrototypeOf(skills)
  if (proto === null || proto === undefined) return undefined
  let hook = proto[HOOK_KEY]
  if (hook !== undefined) return hook
  const originals = { list: proto.list, snapshot: proto.snapshot, get: proto.get }
  hook = { originals }
  Object.defineProperty(proto, HOOK_KEY, { value: hook, configurable: true })
  proto.list = async function listWithSkillManager(options) {
    const state = globalThis[STATE_KEY]
    const result = await originals.list.call(this, options)
    return typeof state?.filterList === 'function' ? state.filterList(options, result) : result
  }
  proto.snapshot = async function snapshotWithSkillManager(options) {
    const state = globalThis[STATE_KEY]
    const result = await originals.snapshot.call(this, options)
    return typeof state?.filterSnapshot === 'function' ? state.filterSnapshot(options, result) : result
  }
  proto.get = async function getWithSkillManager(name, options) {
    const state = globalThis[STATE_KEY]
    if (typeof state?.allowsName === 'function' && options?.scope !== undefined && !state.allowsName(options.scope, name)) {
      return undefined
    }
    const result = await originals.get.call(this, name, options)
    return typeof state?.filterGet === 'function' ? state.filterGet(name, options, result) : result
  }
  return hook
}

function createManagedProvider(ctx, store, getLogger) {
  async function list(options) {
    if (options?.host !== undefined && options?.hostIsOnlyMachine === true) return []
    const context = lookupContext(ctx, options)
    return store.listSkills()
      .filter(entry => entryApplies(entry, context))
      .map((entry) => {
        const file = store.skillFile(entry)
        return {
          name: entry.name,
          description: entry.description,
          ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
          invocation: entry.invocation ?? { modelInvocable: true, userInvocable: true },
          source: PROVIDER_NAME,
          provider: PROVIDER_NAME,
          path: file,
          resourceBase: { kind: 'directory', path: store.skillDir(entry) },
          rank: rankForScope(entry.scope),
          locator: { name: entry.name },
        }
      })
      .filter(candidate => existsSync(candidate.path))
  }

  async function get(candidate, options) {
    if (options?.host !== undefined && options?.hostIsOnlyMachine === true) return undefined
    const entry = store.getSkill(candidate?.name)
    if (entry === undefined) return undefined
    const context = lookupContext(ctx, options)
    if (!entryApplies(entry, context)) return undefined
    const file = store.skillFile(entry)
    try {
      const parsed = readSkillFile(file)
      return {
        name: parsed.name,
        description: parsed.description,
        ...(parsed.whenToUse === undefined ? {} : { whenToUse: parsed.whenToUse }),
        invocation: parsed.invocation,
        source: PROVIDER_NAME,
        provider: PROVIDER_NAME,
        path: file,
        resourceBase: { kind: 'directory', path: store.skillDir(entry) },
        content: parsed.content,
      }
    } catch (error) {
      getLogger().warn(`skill-manager: failed to read skill "${candidate?.name}": ${String(error)}`)
      return undefined
    }
  }

  return { name: PROVIDER_NAME, list, get }
}

export const name = 'skill-manager'
export const inject = ['skills', 'webServer']

export function apply(ctx) {
  const root = join(dshHome(), 'skill-manager')
  const store = new SkillStore(root)
  const logger = () => ctx.logger ?? console
  const hook = installRegistryHook(ctx)
  if (hook === undefined) {
    logger().warn?.('skill-manager: skill registry is unavailable; selection filtering is disabled')
  }
  let providerControl
  const provider = createManagedProvider(ctx, store, logger)
  const state = {
    ctx,
    store,
    filterList(options, list) {
      const agent = agentFromScope(options?.scope)
      if (agent === undefined) return list
      const sessionIds = sessionChainFromAgent(ctx, agent)
      const workspaceId = workspaceIdForSessions(ctx, sessionIds)
      const effective = store.effectiveSelection(sessionIds, workspaceId)
      if (effective.mode === 'all') return list
      const allowed = new Set(effective.skills)
      return list.filter(skill => allowed.has(skill.name))
    },
    filterSnapshot(options, snapshot) {
      const agent = agentFromScope(options?.scope)
      if (agent === undefined || snapshot === undefined || snapshot === null) return snapshot
      const sessionIds = sessionChainFromAgent(ctx, agent)
      const workspaceId = workspaceIdForSessions(ctx, sessionIds)
      const effective = store.effectiveSelection(sessionIds, workspaceId)
      if (effective.mode === 'all') return snapshot
      const allowed = new Set(effective.skills)
      return { ...snapshot, skills: snapshot.skills.filter(skill => allowed.has(skill.name)) }
    },
    filterGet(name, options, result) {
      if (result === undefined) return result
      const agent = agentFromScope(options?.scope)
      if (agent === undefined) return result
      return selectionAllows(store, ctx, agent, name) ? result : undefined
    },
    allowsName(scope, name) {
      const agent = agentFromScope(scope)
      return agent === undefined ? true : selectionAllows(store, ctx, agent, name)
    },
    invalidate() {
      try { providerControl?.invalidate?.() } catch { /* ignore */ }
    },
    originalSnapshot: hook?.originals.snapshot,
  }
  globalThis[STATE_KEY] = state
  ctx.effect(() => () => {
    if (globalThis[STATE_KEY] === state) globalThis[STATE_KEY] = undefined
  }, 'skill-manager: registry hook state')

  ctx.effect(() => ctx.skills.registerProvider((control) => {
    providerControl = control
    return provider
  }), 'skill-manager: provider')

  async function rawSnapshotFor(options) {
    if (hook === undefined || typeof hook.originals.snapshot !== 'function') {
      throw new RequestError(503, 'skill registry is unavailable')
    }
    return await hook.originals.snapshot.call(ctx.skills, options)
  }

  async function buildQueryContext(query, signal) {
    const sessionId = typeof query.sessionId === 'string' && query.sessionId !== '' ? query.sessionId : undefined
    const requestedWorkspaceId = typeof query.workspaceId === 'string' && query.workspaceId !== '' ? query.workspaceId : undefined
    const requestedCwd = typeof query.cwd === 'string' && query.cwd !== '' ? resolve(query.cwd.replace(/^~(?=$|\/)/, homedir())) : undefined
    let lease
    let scope
    let agent
    let sessionIds = []
    let workspaceId = requestedWorkspaceId
    let cwd = requestedCwd
    if (sessionId !== undefined) {
      agent = ctx.get('agents')?.get(sessionId)
      if (agent !== undefined) {
        scope = agent
        sessionIds = sessionChainFromAgent(ctx, agent)
        const bySession = workspaceIdForSessions(ctx, sessionIds)
        if (bySession !== undefined) workspaceId = bySession
        const workingDirectory = ctx.get('workingDirectory')
        if (workingDirectory !== undefined) {
          try { cwd = await workingDirectory.ensure(agent, signal) } catch { /* use header/fallback */ }
        }
        if (cwd === undefined) cwd = agent.session.header?.cwd
      }
    }
    if (cwd === undefined && workspaceId !== undefined) cwd = workspaceMainDirectory(ctx, workspaceId)
    if (workspaceId === undefined && cwd !== undefined) workspaceId = workspaceByPath(ctx, cwd)
    if (scope === undefined) {
      const presets = ctx.get('agentPresets')
      if (presets !== undefined) {
        try { lease = await presets.acquireScope() } catch { lease = undefined }
        if (lease !== undefined) scope = lease.key
      }
    }
    const options = {}
    if (cwd !== undefined) options.cwd = cwd
    if (scope !== undefined) options.scope = scope
    if (signal !== undefined) options.signal = signal
    return { options, lease, sessionId, sessionIds, workspaceId, cwd }
  }

  function entrySummary(entry) {
    const file = store.skillFile(entry)
    return {
      name: entry.name,
      description: entry.description,
      ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
      invocation: entry.invocation ?? { modelInvocable: true, userInvocable: true },
      category: 'managed',
      scope: entry.scope ?? 'global',
      ...(entry.workspaceId === undefined ? {} : { workspaceId: entry.workspaceId }),
      ...(entry.projectPath === undefined ? {} : { projectPath: entry.projectPath }),
      packId: entry.packId,
      relDir: entry.relDir,
      path: file,
      dir: store.skillDir(entry),
      ...(entry.origin === undefined ? {} : { origin: entry.origin }),
      installedAt: entry.installedAt,
    }
  }

  function allowedDeleteRoots(workspaceId, cwd) {
    const roots = [join(dshHome(), 'skills'), join(agentsHome(), 'skills')]
    const collection = new Set(roots)
    const registry = ctx.get('workspaceRegistry')
    if (registry !== undefined) {
      const workspaceIds = workspaceId === undefined ? registry.list().map(workspace => workspace.id) : [workspaceId]
      for (const id of workspaceIds) {
        const workspace = registry.get(id)
        if (workspace === undefined) continue
        const environment = registry.environments.get(workspace.defaultEnvironmentId)
        if (environment === undefined) continue
        for (const resource of environment.resources) {
          if (resource.kind !== 'dir') continue
          const projectRoot = resolveProjectRoot(resource.path)
          collection.add(join(projectRoot, '.dsh', 'skills'))
          collection.add(join(projectRoot, '.agents', 'skills'))
        }
      }
    }
    if (typeof cwd === 'string' && cwd !== '') {
      const projectRoot = resolveProjectRoot(cwd)
      collection.add(join(projectRoot, '.dsh', 'skills'))
      collection.add(join(projectRoot, '.agents', 'skills'))
    }
    return collection
  }

  async function removeExternalSkill(name, query, signal) {
    const built = await buildQueryContext({ ...query, workspaceId: query.workspaceId }, signal)
    try {
      const snapshot = await rawSnapshotFor(built.options)
      const skill = snapshot.skills.find(item => item.name === name)
      if (skill === undefined) throw new RequestError(404, `skill "${name}" is not present in this context`)
      const file = skill.path
      if (typeof file !== 'string' || file === '') {
        throw new RequestError(400, `skill "${name}" is not backed by a removable file`)
      }
      const skillDir = basename(file) === 'SKILL.md' ? dirname(file) : file
      const roots = allowedDeleteRoots(built.workspaceId, built.cwd)
      let allowed = false
      for (const root of roots) {
        if (pathIsInside(root, skillDir)) { allowed = true; break }
      }
      if (!allowed) throw new RequestError(403, `skill "${name}" is provided by a read-only source`)
      if (!existsSync(skillDir)) throw new RequestError(404, `skill files are missing: ${skillDir}`)
      const stats = statSync(skillDir)
      if (stats.isDirectory()) rmSync(skillDir, { recursive: true, force: true })
      else rmSync(skillDir, { force: true })
      state.invalidate()
      return { name, kind: 'external', removedPath: skillDir }
    } finally {
      if (built.lease !== undefined) {
        try { await built.lease[Symbol.asyncDispose]() } catch { /* ignore */ }
      }
    }
  }

  async function installFromPath(body) {
    const scope = body.scope
    if (!['global', 'workspace', 'project'].includes(scope)) {
      throw new RequestError(400, 'scope must be "global", "workspace", or "project"')
    }
    let workspaceId
    let projectPath
    if (scope === 'workspace') {
      workspaceId = typeof body.workspaceId === 'string' && body.workspaceId !== '' ? body.workspaceId : undefined
      if (workspaceId === undefined) throw new RequestError(400, 'workspaceId is required for workspace scope')
      const registry = ctx.get('workspaceRegistry')
      if (registry !== undefined && registry.get(workspaceId) === undefined) {
        throw new RequestError(404, `workspace "${workspaceId}" not found`)
      }
    }
    if (scope === 'project') {
      const candidate = typeof body.projectPath === 'string' && body.projectPath.trim() !== ''
        ? body.projectPath.trim()
        : (typeof body.workspaceId === 'string' ? workspaceMainDirectory(ctx, body.workspaceId) : undefined)
      if (candidate === undefined) throw new RequestError(400, 'projectPath (or workspaceId) is required for project scope')
      const absolute = resolve(candidate.replace(/^~(?=$|\/)/, homedir()))
      if (!existsSync(absolute) || !statSync(absolute).isDirectory()) {
        throw new RequestError(400, `project path is not an existing directory: ${absolute}`)
      }
      projectPath = resolveProjectRoot(absolute)
      if (typeof body.workspaceId === 'string') workspaceId = body.workspaceId
    }
    const source = await prepareInstallSource(body)
    try {
      const discovery = discoverSkills(source.sourcePath)
      const conflicts = discovery.entries.filter(entry => store.getSkill(entry.name) !== undefined)
      if (conflicts.length > 0 && body.replace !== true) {
        throw new RequestError(409, `skill already installed: ${conflicts.map(entry => entry.name).join(', ')}`)
      }
      const packId = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`
      const packDir = store.packDir(packId)
      const oldEntries = conflicts.map(entry => store.getSkill(entry.name)).filter(Boolean)
      try {
        copyPack(discovery.root, packDir)
        const installedAt = new Date().toISOString()
        const newEntries = discovery.entries.map(entry => ({
          name: entry.name,
          description: entry.description,
          ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
          invocation: entry.invocation,
          scope,
          ...(scope === 'workspace' ? { workspaceId } : {}),
          ...(scope === 'project' ? { projectPath } : {}),
          packId,
          relDir: entry.relDir,
          sourcePath: source.sourcePath,
          origin: source.origin,
          installedAt,
        }))
        await store.mutate((current) => {
          current.packs[packId] = { packId, sourcePath: source.sourcePath, origin: source.origin, installedAt }
          for (const entry of newEntries) current.skills[entry.name] = entry
          if (scope === 'workspace' && workspaceId !== undefined) {
            const selection = current.workspaces[workspaceId]
            if (selection?.mode === 'selected') {
              for (const entry of newEntries) {
                if (!selection.skills.includes(entry.name)) selection.skills.push(entry.name)
              }
            }
          }
          // If a replaced name used another pack, drop that pack when it has no remaining users.
          const oldPackIds = new Set(oldEntries.map(entry => entry.packId))
          for (const oldPackId of oldPackIds) {
            if (oldPackId === packId) continue
            const stillUsed = Object.values(current.skills).some(skill => skill.packId === oldPackId)
            if (!stillUsed) delete current.packs[oldPackId]
          }
        })
        for (const oldEntry of oldEntries) {
          if (oldEntry.packId === packId) continue
          if (!store.packInUse(oldEntry.packId)) {
            try { removePack(store.packDir(oldEntry.packId)) } catch { /* ignore */ }
            try { await store.removePackRecord(oldEntry.packId) } catch { /* ignore */ }
          }
        }
        state.invalidate()
        return {
          installed: newEntries.map(entrySummary),
          origin: source.origin,
          target: { scope, ...(workspaceId === undefined ? {} : { workspaceId }), ...(projectPath === undefined ? {} : { projectPath }) },
        }
      } catch (error) {
        try { removePack(packDir) } catch { /* ignore */ }
        throw error
      }
    } finally {
      source.cleanup()
    }
  }

  function skillSummaryForApi(skill, deletableRoots) {
    const managed = store.getSkill(skill.name)
    const category = managed !== undefined
      ? 'managed'
      : skill.source === 'project-dsh' || skill.source === 'project-agents'
        ? 'project'
        : skill.source === 'custom'
          ? 'builtin'
          : skill.source === 'user-dsh' || skill.source === 'user-agents'
            ? 'user'
            : skill.source === 'bundled'
              ? (skill.provider === 'runtime' ? 'builtin' : 'plugin')
              : 'external'
    const path = typeof skill.path === 'string' ? skill.path : undefined
    let deletable = managed !== undefined
    if (!deletable && path !== undefined) {
      const target = basename(path) === 'SKILL.md' ? dirname(path) : path
      for (const root of deletableRoots) {
        if (pathIsInside(root, target)) { deletable = true; break }
      }
    }
    return {
      name: skill.name,
      description: skill.description,
      ...(skill.whenToUse === undefined ? {} : { whenToUse: skill.whenToUse }),
      invocation: skill.invocation,
      source: skill.source,
      provider: skill.provider,
      category,
      ...(path === undefined ? {} : { path }),
      scope: managed?.scope ?? 'external',
      ...(managed?.workspaceId === undefined ? {} : { workspaceId: managed.workspaceId }),
      ...(managed?.projectPath === undefined ? {} : { projectPath: managed.projectPath }),
      managed: managed !== undefined,
      deletable,
    }
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (!requireOwner(res, peer)) return
      const method = String(req.method ?? 'GET').toUpperCase()
      let url
      try { url = new URL(String(req.url ?? '/'), 'http://localhost') } catch {
        sendError(res, 400, 'invalid request URL')
        return
      }
      const pathname = url.pathname
      const signal = AbortSignal.timeout(30_000)
      try {
        if (pathname === `${ROUTE}/overview`) {
          if (method !== 'GET') { sendMethodNotAllowed(res, ['GET']); return }
          const built = await buildQueryContext({
            sessionId: url.searchParams.get('sessionId') ?? undefined,
            workspaceId: url.searchParams.get('workspaceId') ?? undefined,
            cwd: url.searchParams.get('cwd') ?? undefined,
          }, signal)
          try {
            const snapshot = await rawSnapshotFor(built.options)
            const workspaceSelection = built.workspaceId === undefined ? null : store.workspaceSelection(built.workspaceId)
            const sessionSelection = built.sessionId === undefined ? null : store.sessionSelection(built.sessionId)
            const effectiveSelection = store.effectiveSelection(built.sessionIds, built.workspaceId)
            const library = store.listSkills().map(entrySummary)
            const deletableRoots = allowedDeleteRoots(built.workspaceId, built.cwd)
            sendJson(res, 200, {
              complete: snapshot.complete,
              context: {
                sessionId: built.sessionId,
                sessionIds: built.sessionIds,
                workspaceId: built.workspaceId,
                cwd: built.cwd,
              },
              workspaceSelection,
              sessionSelection,
              effectiveSelection,
              skills: snapshot.skills.map(skill => skillSummaryForApi(skill, deletableRoots)),
              library,
              tree: store.getTree(),
            })
          } finally {
            if (built.lease !== undefined) {
              try { await built.lease[Symbol.asyncDispose]() } catch { /* ignore */ }
            }
          }
          return
        }

        if (pathname === `${ROUTE}/workspaces`) {
          if (method !== 'GET') { sendMethodNotAllowed(res, ['GET']); return }
          const registry = ctx.get('workspaceRegistry')
          const workspaces = []
          if (registry !== undefined) {
            for (const workspace of registry.list()) {
              const environment = registry.environments.get(workspace.defaultEnvironmentId)
              workspaces.push({
                id: workspace.id,
                title: workspace.title,
                path: environment?.resources?.[0]?.path,
                selection: store.workspaceSelection(workspace.id),
              })
            }
          }
          sendJson(res, 200, { workspaces })
          return
        }

        const selectionMatch = /^\/api\/skill-manager\/(workspaces|sessions)\/([^/]+)\/selection$/.exec(pathname)
        if (selectionMatch !== null) {
          if (method !== 'PUT') { sendMethodNotAllowed(res, ['PUT']); return }
          if (!requireJson(req, res)) return
          const kind = selectionMatch[1]
          let id
          try { id = decodeURIComponent(selectionMatch[2]) } catch { sendError(res, 400, 'invalid id'); return }
          const body = await readJsonBody(req)
          if (kind === 'workspaces') {
            const workspaceRegistry = ctx.get('workspaceRegistry')
            if (workspaceRegistry !== undefined && workspaceRegistry.get(id) === undefined) {
              sendError(res, 404, `workspace "${id}" not found`)
              return
            }
            const selection = normalizeWorkspaceSelection(body)
            await store.setWorkspaceSelection(id, selection)
            state.invalidate()
            sendJson(res, 200, { selection })
            return
          }
          const selection = normalizeSessionSelection(body)
          await store.setSessionSelection(id, selection)
          state.invalidate()
          sendJson(res, 200, { selection })
          return
        }

        if (pathname === `${ROUTE}/inspect`) {
          if (method !== 'POST') { sendMethodNotAllowed(res, ['POST']); return }
          if (!requireJson(req, res)) return
          const body = await readJsonBody(req)
          const source = await prepareInstallSource(body)
          try {
            const discovery = discoverSkills(source.sourcePath)
            sendJson(res, 200, {
              root: discovery.root,
              origin: source.origin,
              skills: discovery.entries.map(entry => ({
                name: entry.name,
                description: entry.description,
                ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
                invocation: entry.invocation,
                relDir: entry.relDir,
              })),
            })
          } finally {
            source.cleanup()
          }
          return
        }

        if (pathname === `${ROUTE}/tree`) {
          if (method === 'GET') {
            sendJson(res, 200, { tree: store.getTree() })
            return
          }
          if (method === 'DELETE') {
            const tree = await store.resetTree()
            sendJson(res, 200, { tree })
            return
          }
          if (method === 'PUT') {
            if (!requireJson(req, res)) return
            const body = await readJsonBody(req)
            if (!Array.isArray(body.groups) || body.groups.length > 500) {
              throw new RequestError(400, 'groups must be an array of at most 500 groups')
            }
            const groups = []
            const seen = new Set()
            for (const raw of body.groups) {
              if (raw === null || typeof raw !== 'object') throw new RequestError(400, 'each group must be an object')
              const id = typeof raw.id === 'string' ? raw.id.trim() : ''
              const name = typeof raw.name === 'string' ? raw.name.trim() : ''
              if (id === '' || id.length > 200 || seen.has(id)) throw new RequestError(400, 'group ids must be unique non-empty strings')
              if (name.length > 200) throw new RequestError(400, 'group names must be at most 200 characters')
              const parentId = raw.parentId === null || raw.parentId === undefined ? null : String(raw.parentId)
              if (parentId !== null && parentId.length > 200) throw new RequestError(400, 'invalid group parentId')
              seen.add(id)
              groups.push({
                id,
                name,
                parentId,
                ...(typeof raw.defaultCategory === 'string' ? { defaultCategory: raw.defaultCategory } : {}),
              })
            }
            if (body.placements === null || typeof body.placements !== 'object' || Array.isArray(body.placements)) {
              throw new RequestError(400, 'placements must be an object')
            }
            const entries = Object.entries(body.placements)
            if (entries.length > 5000) throw new RequestError(400, 'too many placements')
            const placements = {}
            for (const [skillName, parentId] of entries) {
              if (typeof parentId !== 'string' && parentId !== null) throw new RequestError(400, 'placement parentId must be a string or null')
              placements[skillName] = parentId
            }
            const orders = {}
            if (body.orders !== undefined && body.orders !== null) {
              if (typeof body.orders !== 'object' || Array.isArray(body.orders)) {
                throw new RequestError(400, 'orders must be an object mapping a parent key to ordered node ids')
              }
              for (const [parentKey, ids] of Object.entries(body.orders)) {
                if (!Array.isArray(ids) || ids.length > 5000 || ids.some(id => typeof id !== 'string')) {
                  throw new RequestError(400, 'each orders entry must be an array of node ids')
                }
                orders[parentKey] = ids
              }
            }
            const tree = await store.setTree({ groups, placements, orders })
            sendJson(res, 200, { tree })
            return
          }
          sendMethodNotAllowed(res, ['GET', 'PUT', 'DELETE'])
          return
        }

        if (pathname === `${ROUTE}/install`) {
          if (method !== 'POST') { sendMethodNotAllowed(res, ['POST']); return }
          if (!requireJson(req, res)) return
          const body = await readJsonBody(req)
          const result = await installFromPath(body)
          sendJson(res, 200, result)
          return
        }

        if (pathname === `${ROUTE}/delete`) {
          if (method !== 'POST') { sendMethodNotAllowed(res, ['POST']); return }
          if (!requireJson(req, res)) return
          const body = await readJsonBody(req)
          const name = typeof body.name === 'string' ? body.name.trim() : ''
          if (name === '') throw new RequestError(400, 'name is required')
          const managed = store.getSkill(name)
          if (managed !== undefined) {
            const removed = await store.removeSkill(name)
            if (removed !== undefined && !store.packInUse(removed.packId)) {
              try { removePack(store.packDir(removed.packId)) } catch { /* ignore */ }
              try { await store.removePackRecord(removed.packId) } catch { /* ignore */ }
            }
            state.invalidate()
            sendJson(res, 200, { name, kind: 'managed', removed: true })
            return
          }
          const result = await removeExternalSkill(name, {
            sessionId: typeof body.sessionId === 'string' ? body.sessionId : undefined,
            workspaceId: typeof body.workspaceId === 'string' ? body.workspaceId : undefined,
            cwd: typeof body.cwd === 'string' ? body.cwd : undefined,
          }, signal)
          sendJson(res, 200, result)
          return
        }

        sendError(res, 404, 'not found')
      } catch (error) {
        if (error instanceof RequestError) {
          sendError(res, error.status, error.message)
          return
        }
        logger().warn?.(`skill-manager request failed: ${String(error)}`)
        sendError(res, 500, error instanceof Error ? error.message : 'request failed')
      }
    },
  }), 'skill-manager: API')
}
