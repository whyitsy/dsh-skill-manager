/** Frontmatter parsing, skill discovery, and pack file operations. */
import {
  cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

export const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_FILES = 4000
const MAX_BYTES = 64 * 1024 * 1024
const MAX_DEPTH = 6
const SKIP_NAMES = new Set(['.git', 'node_modules', '.DS_Store', '__pycache__'])

/**
 * Parse the small YAML subset used by SKILL.md frontmatter.
 * Supports scalar values, single/double quotes, and | / > block scalars.
 * @param {string} text - YAML body without the fence lines.
 * @returns {Record<string, string>} top-level scalar fields.
 */
export function parseYamlLite(text) {
  const data = {}
  const lines = text.split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (line.trim() === '' || line.trimStart().startsWith('#') || /^\s/.test(line)) continue
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if (/^[|>][+-]?$/.test(value)) {
      const folded = value.startsWith('>')
      const block = []
      let j = index + 1
      while (j < lines.length) {
        const next = lines[j]
        if (next.trim() !== '' && !/^\s/.test(next)) break
        block.push(next)
        j += 1
      }
      index = j - 1
      const nonEmpty = block.filter(item => item.trim() !== '')
      const indent = nonEmpty.length === 0 ? 0 : Math.min(...nonEmpty.map(item => /^\s*/.exec(item)[0].length))
      const stripped = block.map(item => item.slice(Math.min(indent, item.length)))
      data[key] = folded ? stripped.join(' ').replace(/\s+/g, ' ').trim() : stripped.join('\n').trim()
      continue
    }
    if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
      try {
        data[key] = JSON.parse(value)
        continue
      } catch {
        data[key] = value.slice(1, -1)
        continue
      }
    }
    if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
      data[key] = value.slice(1, -1).replaceAll("''", "'")
      continue
    }
    const comment = value.search(/\s+#/)
    if (comment !== -1) value = value.slice(0, comment).trim()
    data[key] = value
  }
  return data
}

/**
 * Split a SKILL.md into frontmatter fields and body.
 * @param {string} raw - full file text.
 * @returns {{data: Record<string, string>, content: string, hasFrontmatter: boolean}} parsed pieces.
 */
export function parseSkillText(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw)
  if (!match) return { data: {}, content: raw, hasFrontmatter: false }
  return {
    data: parseYamlLite(match[1]),
    content: raw.slice(match[0].length).trimStart(),
    hasFrontmatter: true,
  }
}

/**
 * Interpret the invocation booleans of a skill frontmatter.
 * @param {Record<string, string>} data - parsed frontmatter.
 * @returns {{modelInvocable: boolean, userInvocable: boolean}} normalized policy.
 */
export function parseInvocation(data) {
  const readBoolean = (key, raw) => {
    if (raw === undefined) return undefined
    if (typeof raw === 'boolean') return raw
    const text = String(raw).trim().toLowerCase()
    if (['true', 'yes', 'on', '1'].includes(text)) return true
    if (['false', 'no', 'off', '0'].includes(text)) return false
    throw new Error(`invalid boolean for "${key}": ${JSON.stringify(raw)}`)
  }
  const disableModel = readBoolean('disable-model-invocation', data['disable-model-invocation'])
  const user = readBoolean('user-invocable', data['user-invocable'])
  return {
    modelInvocable: disableModel === true ? false : true,
    userInvocable: user === false ? false : true,
  }
}

/**
 * Read and validate one SKILL.md.
 * @param {string} file - absolute SKILL.md path.
 * @returns {{name: string, description: string, whenToUse?: string, invocation: object, content: string, raw: string}} parsed definition.
 */
export function readSkillFile(file) {
  const raw = readFileSync(file, 'utf8')
  const parsed = parseSkillText(raw)
  if (!parsed.hasFrontmatter) throw new Error(`${file} has no YAML frontmatter`)
  const name = typeof parsed.data.name === 'string' ? parsed.data.name.trim() : ''
  const description = typeof parsed.data.description === 'string' ? parsed.data.description.trim() : ''
  if (!SKILL_NAME_PATTERN.test(name)) {
    throw new Error(`${file} has invalid skill name ${JSON.stringify(name)}`)
  }
  if (description === '') throw new Error(`${file} has no description`)
  const whenToUse = typeof parsed.data.whenToUse === 'string' && parsed.data.whenToUse.trim() !== ''
    ? parsed.data.whenToUse.trim() : undefined
  return {
    name,
    description,
    ...(whenToUse === undefined ? {} : { whenToUse }),
    invocation: parseInvocation(parsed.data),
    content: parsed.content,
    raw,
  }
}

function isDirectory(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}

function hasSkillFile(dir) {
  try { return statSync(join(dir, 'SKILL.md')).isFile() } catch { return false }
}

/**
 * Find skill directories under one installation source.
 * A directory containing SKILL.md is treated as a single skill and not descended into;
 * otherwise directory bundles are collected recursively until a skill root is found.
 * @param {string} sourcePath - directory or SKILL.md path.
 * @returns {{root: string, entries: Array<{dir: string, file: string, relDir: string, name: string, description: string, whenToUse?: string, invocation: object}>}} discovery result.
 */
export function discoverSkills(sourcePath) {
  const absolute = resolve(sourcePath.replace(/^~(?=$|\/)/, process.env.HOME ?? '~'))
  let root = absolute
  if (existsSync(absolute) && lstatSync(absolute).isFile()) {
    if (basename(absolute) !== 'SKILL.md') throw new Error(`${absolute} is not a SKILL.md file`)
    root = dirname(absolute)
  }
  if (!isDirectory(root)) throw new Error(`${root} is not a directory`)
  const found = []
  const visit = (dir, depth) => {
    if (hasSkillFile(dir)) {
      found.push(dir)
      return
    }
    if (depth >= MAX_DEPTH) return
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || SKIP_NAMES.has(entry.name) || entry.name.startsWith('.')) continue
      visit(join(dir, entry.name), depth + 1)
    }
  }
  visit(root, 0)
  if (found.length === 0) throw new Error(`no SKILL.md found under ${root}`)
  const entries = found.map((dir) => {
    const file = join(dir, 'SKILL.md')
    const skill = readSkillFile(file)
    const relDir = relative(root, dir)
    return {
      dir,
      file,
      relDir: relDir === '' ? '.' : relDir,
      name: skill.name,
      description: skill.description,
      ...(skill.whenToUse === undefined ? {} : { whenToUse: skill.whenToUse }),
      invocation: skill.invocation,
      content: skill.content,
    }
  })
  const names = new Set()
  for (const entry of entries) {
    if (names.has(entry.name)) throw new Error(`duplicate skill name "${entry.name}" under ${root}`)
    names.add(entry.name)
  }
  return { root, entries: entries.sort((a, b) => a.name.localeCompare(b.name)) }
}

/**
 * Enforce pack size/file-count limits and reject symbolic links.
 * @param {string} root - pack root.
 * @returns {{files: number, bytes: number}} measured pack size.
 */
export function measurePack(root) {
  let files = 0
  let bytes = 0
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_NAMES.has(entry.name)) continue
      const path = join(dir, entry.name)
      if (entry.isSymbolicLink()) throw new Error(`symbolic links are not allowed in a skill pack: ${path}`)
      if (entry.isDirectory()) {
        visit(path)
      } else if (entry.isFile()) {
        files += 1
        bytes += statSync(path).size
        if (files > MAX_FILES) throw new Error(`skill pack has more than ${MAX_FILES} files`)
        if (bytes > MAX_BYTES) throw new Error(`skill pack is larger than ${MAX_BYTES} bytes`)
      }
    }
  }
  visit(root)
  return { files, bytes }
}

/**
 * Copy a source pack into the managed library.
 * @param {string} sourceRoot - source directory to copy.
 * @param {string} destDir - destination pack directory.
 * @returns {void}
 */
export function copyPack(sourceRoot, destDir) {
  measurePack(sourceRoot)
  mkdirSync(dirname(destDir), { recursive: true })
  cpSync(sourceRoot, destDir, {
    recursive: true,
    force: true,
    errorOnExist: false,
    filter: (src) => {
      const name = basename(src)
      if (SKIP_NAMES.has(name)) return false
      try {
        if (lstatSync(src).isSymbolicLink()) return false
      } catch {
        return false
      }
      return true
    },
  })
}

export function removePack(destDir) {
  rmSync(destDir, { recursive: true, force: true })
}

/**
 * Resolve the nearest ancestor containing .git, or the directory itself.
 * @param {string} cwd - input directory.
 * @returns {string} canonical project root.
 */
export function resolveProjectRoot(cwd) {
  let current
  try { current = realpathSync(resolve(cwd)) } catch { current = resolve(cwd) }
  const start = current
  while (true) {
    if (existsSync(join(current, '.git'))) return current
    const parent = dirname(current)
    if (parent === current) return start
    current = parent
  }
}

export function pathIsInside(root, candidate) {
  const left = resolve(root)
  const right = resolve(candidate)
  return right === left || right.startsWith(`${left}${sep}`)
}
