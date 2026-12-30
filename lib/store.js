/** Durable state for managed skills, workspace defaults, and per-session overrides. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { SKILL_NAME_PATTERN } from './skills.js'

const STATE_VERSION = 1

function emptyState() {
  return {
    version: STATE_VERSION,
    packs: {},
    skills: {},
    workspaces: {},
    sessions: {},
    tree: { custom: false, groups: [], placements: {}, orders: {} },
  }
}

function normalizeState(raw) {
  const state = emptyState()
  if (raw === null || typeof raw !== 'object') return state
  if (raw.packs !== null && typeof raw.packs === 'object') state.packs = { ...raw.packs }
  if (raw.skills !== null && typeof raw.skills === 'object') state.skills = { ...raw.skills }
  if (raw.workspaces !== null && typeof raw.workspaces === 'object') state.workspaces = { ...raw.workspaces }
  if (raw.sessions !== null && typeof raw.sessions === 'object') state.sessions = { ...raw.sessions }
  if (raw.tree !== null && typeof raw.tree === 'object') {
    state.tree = {
      custom: raw.tree.custom === true,
      groups: Array.isArray(raw.tree.groups) ? raw.tree.groups.filter(group => group !== null && typeof group === 'object') : [],
      placements: raw.tree.placements !== null && typeof raw.tree.placements === 'object' && !Array.isArray(raw.tree.placements)
        ? { ...raw.tree.placements }
        : {},
      orders: raw.tree.orders !== null && typeof raw.tree.orders === 'object' && !Array.isArray(raw.tree.orders)
        ? Object.fromEntries(Object.entries(raw.tree.orders)
          .filter(([, ids]) => Array.isArray(ids))
          .map(([key, ids]) => [key, ids.filter(id => typeof id === 'string')]))
        : {},
    }
  }
  return state
}

function normalizeSkillList(value) {
  if (!Array.isArray(value)) throw new Error('selected skills must be an array')
  const names = []
  for (const item of value) {
    if (typeof item !== 'string' || !SKILL_NAME_PATTERN.test(item)) {
      throw new Error(`invalid skill name in selection: ${JSON.stringify(item)}`)
    }
    if (!names.includes(item)) names.push(item)
  }
  return names
}

/**
 * Normalize one workspace selection body.
 * `all` is represented by absence (null).
 * @param {unknown} input - raw request payload.
 * @returns {{mode: 'selected', skills: string[]} | null} normalized selection.
 */
export function normalizeWorkspaceSelection(input) {
  if (input === null || input === undefined) return null
  if (typeof input !== 'object') throw new Error('selection must be an object')
  const mode = input.mode
  if (mode === 'all') return null
  if (mode !== 'selected') throw new Error('workspace selection mode must be "all" or "selected"')
  return { mode: 'selected', skills: normalizeSkillList(input.skills) }
}

/**
 * Normalize one session override. `inherit` means absence.
 * @param {unknown} input - raw request payload.
 * @returns {{mode: 'all', skills: []} | {mode: 'selected', skills: string[]} | null} normalized override.
 */
export function normalizeSessionSelection(input) {
  if (input === null || input === undefined) return null
  if (typeof input !== 'object') throw new Error('selection must be an object')
  const mode = input.mode
  if (mode === 'inherit') return null
  if (mode === 'all') return { mode: 'all', skills: [] }
  if (mode === 'selected') return { mode: 'selected', skills: normalizeSkillList(input.skills) }
  throw new Error('session selection mode must be "inherit", "all", or "selected"')
}

/**
 * Resolve a session's effective injection selection.
 * @param {object} state - stored state.
 * @param {readonly string[]} sessionIds - session chain, nearest first.
 * @param {string | undefined} workspaceId - owning workspace.
 * @returns {{mode: 'all'|'selected', skills: string[], source: 'session'|'workspace'|'default', sessionId?: string}} effective selection.
 */
export function resolveEffectiveSelection(state, sessionIds, workspaceId) {
  for (const sessionId of sessionIds ?? []) {
    const selected = state.sessions[sessionId]
    if (selected !== undefined) {
      if (selected.mode === 'all') return { mode: 'all', skills: [], source: 'session', sessionId }
      return { mode: 'selected', skills: [...(selected.skills ?? [])], source: 'session', sessionId }
    }
  }
  if (workspaceId !== undefined) {
    const selected = state.workspaces[workspaceId]
    if (selected !== undefined) {
      return { mode: 'selected', skills: [...(selected.skills ?? [])], source: 'workspace', workspaceId }
    }
  }
  return { mode: 'all', skills: [], source: 'default' }
}

export class SkillStore {
  /** @param {string} root - `$DSH_HOME/skill-manager`. */
  constructor(root) {
    this.root = root
    this.stateFile = join(root, 'state.json')
    this.packsRoot = join(root, 'packs')
    this.state = emptyState()
    this.writeChain = Promise.resolve()
    this.load()
  }

  load() {
    if (!existsSync(this.stateFile)) return
    try {
      const raw = JSON.parse(readFileSync(this.stateFile, 'utf8'))
      this.state = normalizeState(raw)
    } catch {
      const backup = `${this.stateFile}.corrupt-${Date.now()}`
      try { renameSync(this.stateFile, backup) } catch { /* ignore */ }
      this.state = emptyState()
    }
  }

  async saveNow() {
    mkdirSync(dirname(this.stateFile), { recursive: true })
    mkdirSync(this.packsRoot, { recursive: true })
    const temp = `${this.stateFile}.${process.pid}.${randomUUID()}.tmp`
    try {
      writeFileSync(temp, `${JSON.stringify(this.state, null, 2)}\n`, { mode: 0o600 })
      renameSync(temp, this.stateFile)
    } catch (error) {
      try { unlinkSync(temp) } catch { /* ignore */ }
      throw error
    }
  }

  /** Serialize one state mutation and its durable write. */
  mutate(operation) {
    const task = this.writeChain.then(async () => {
      const result = operation(this.state)
      await this.saveNow()
      return result
    })
    this.writeChain = task.then(() => {}, () => {})
    return task
  }

  packDir(packId) {
    return join(this.packsRoot, packId)
  }

  skillDir(entry) {
    const packDir = this.packDir(entry.packId)
    return entry.relDir === '.' || entry.relDir === '' ? packDir : join(packDir, entry.relDir)
  }

  skillFile(entry) {
    return join(this.skillDir(entry), 'SKILL.md')
  }

  listSkills() {
    return Object.values(this.state.skills)
  }

  getSkill(name) {
    return this.state.skills[name]
  }

  listPacks() {
    return this.state.packs
  }

  packInUse(packId) {
    return Object.values(this.state.skills).some(skill => skill.packId === packId)
  }

  async putSkill(entry, packMeta) {
    return this.mutate((state) => {
      state.packs[entry.packId] = packMeta
      state.skills[entry.name] = entry
      return entry
    })
  }

  async removeSkill(name) {
    return this.mutate((state) => {
      const entry = state.skills[name]
      if (entry === undefined) return undefined
      delete state.skills[name]
      for (const selection of Object.values(state.workspaces)) {
        if (selection?.mode === 'selected') selection.skills = selection.skills.filter(item => item !== name)
      }
      for (const selection of Object.values(state.sessions)) {
        if (selection?.mode === 'selected') selection.skills = selection.skills.filter(item => item !== name)
      }
      return entry
    })
  }

  async updateSkill(name, patch) {
    return this.mutate((state) => {
      const entry = state.skills[name]
      if (entry === undefined) return undefined
      const next = { ...entry, ...patch }
      state.skills[name] = next
      return next
    })
  }

  async removePackRecord(packId) {
    return this.mutate((state) => {
      delete state.packs[packId]
    })
  }

  workspaceSelection(workspaceId) {
    return this.state.workspaces[workspaceId] ?? null
  }

  sessionSelection(sessionId) {
    return this.state.sessions[sessionId] ?? null
  }

  async setWorkspaceSelection(workspaceId, selection) {
    return this.mutate((state) => {
      if (selection === null) delete state.workspaces[workspaceId]
      else state.workspaces[workspaceId] = selection
      return selection
    })
  }

  async setSessionSelection(sessionId, selection) {
    return this.mutate((state) => {
      if (selection === null) delete state.sessions[sessionId]
      else state.sessions[sessionId] = selection
      return selection
    })
  }

  effectiveSelection(sessionIds, workspaceId) {
    return resolveEffectiveSelection(this.state, sessionIds, workspaceId)
  }

  getTree() {
    return this.state.tree ?? { custom: false, groups: [], placements: {}, orders: {} }
  }

  async setTree(tree) {
    return this.mutate((state) => {
      state.tree = {
        custom: true,
        groups: tree.groups,
        placements: tree.placements,
        orders: tree.orders ?? {},
      }
      return state.tree
    })
  }

  async resetTree() {
    return this.mutate((state) => {
      state.tree = { custom: false, groups: [], placements: {}, orders: {} }
      return state.tree
    })
  }
}
