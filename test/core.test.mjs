import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  discoverSkills, parseSkillText, parseInvocation, resolveProjectRoot,
} from '../lib/skills.js'
import {
  SkillStore, normalizeSessionSelection, normalizeWorkspaceSelection, resolveEffectiveSelection,
} from '../lib/store.js'

function makeTempDir() {
  return mkdtempSync(join(tmpdir(), 'dsh-skill-manager-test-'))
}

function writeSkill(dir, name, extra = '') {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: "${name} description"\n${extra}---\n\n# ${name}\n`, 'utf8')
}

test('parseSkillText reads scalar, quoted, and block frontmatter', () => {
  const raw = `---\nname: demo-skill\ndescription: "A quoted description"\ndisable-model-invocation: true\n---\n\nBody\n`
  const parsed = parseSkillText(raw)
  assert.equal(parsed.hasFrontmatter, true)
  assert.equal(parsed.data.name, 'demo-skill')
  assert.equal(parsed.data.description, 'A quoted description')
  assert.equal(parseInvocation(parsed.data).modelInvocable, false)
  assert.equal(parseInvocation(parsed.data).userInvocable, true)
  assert.equal(parsed.content, 'Body\n')

  const folded = parseSkillText(`---\nname: demo\ndescription: >-\n  hello\n  world\n---\nbody`)
  assert.equal(folded.data.description, 'hello world')
})

test('discoverSkills reads a single skill and a collection', () => {
  const root = makeTempDir()
  try {
    const single = join(root, 'single')
    writeSkill(single, 'single-skill')
    const one = discoverSkills(single)
    assert.equal(one.entries.length, 1)
    assert.equal(one.entries[0].name, 'single-skill')
    assert.equal(one.entries[0].relDir, '.')

    const collection = join(root, 'collection')
    writeSkill(join(collection, 'alpha'), 'alpha-skill')
    writeSkill(join(collection, 'nested', 'beta'), 'beta-skill')
    writeFileSync(join(collection, 'shared.txt'), 'shared', 'utf8')
    const many = discoverSkills(collection)
    assert.deepEqual(many.entries.map(entry => entry.name), ['alpha-skill', 'beta-skill'])
    assert.deepEqual(many.entries.map(entry => entry.relDir), ['alpha', 'nested/beta'])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('selection normalization and inheritance', () => {
  assert.equal(normalizeWorkspaceSelection({ mode: 'all' }), null)
  assert.deepEqual(normalizeWorkspaceSelection({ mode: 'selected', skills: ['a', 'a'] }), { mode: 'selected', skills: ['a'] })
  assert.equal(normalizeSessionSelection({ mode: 'inherit' }), null)
  assert.deepEqual(normalizeSessionSelection({ mode: 'all' }), { mode: 'all', skills: [] })

  const state = {
    sessions: { child: { mode: 'selected', skills: ['child-only'] } },
    workspaces: { ws: { mode: 'selected', skills: ['ws-only'] } },
  }
  assert.deepEqual(resolveEffectiveSelection(state, ['child'], 'ws'), { mode: 'selected', skills: ['child-only'], source: 'session', sessionId: 'child' })
  assert.deepEqual(resolveEffectiveSelection(state, ['other'], 'ws'), { mode: 'selected', skills: ['ws-only'], source: 'workspace', workspaceId: 'ws' })
  assert.deepEqual(resolveEffectiveSelection(state, ['other'], 'other-ws'), { mode: 'all', skills: [], source: 'default' })
})

test('SkillStore persists and removes managed entries', async () => {
  const root = makeTempDir()
  try {
    const store = new SkillStore(root)
    const entry = {
      name: 'demo', description: 'demo', invocation: { modelInvocable: true, userInvocable: true },
      scope: 'global', packId: 'pack-1', relDir: '.', installedAt: new Date().toISOString(),
    }
    await store.putSkill(entry, { packId: 'pack-1', sourcePath: '/tmp', installedAt: entry.installedAt })
    await store.setWorkspaceSelection('ws-1', { mode: 'selected', skills: ['demo', 'other'] })
    await store.setSessionSelection('s-1', { mode: 'selected', skills: ['demo'] })
    const reloaded = new SkillStore(root)
    assert.equal(reloaded.getSkill('demo').description, 'demo')
    assert.deepEqual(reloaded.effectiveSelection(['s-1'], 'ws-1'), { mode: 'selected', skills: ['demo'], source: 'session', sessionId: 's-1' })
    const removed = await reloaded.removeSkill('demo')
    assert.equal(removed.name, 'demo')
    assert.deepEqual(reloaded.workspaceSelection('ws-1'), { mode: 'selected', skills: ['other'] })
    assert.deepEqual(reloaded.sessionSelection('s-1'), { mode: 'selected', skills: [] })
    assert.equal(existsSync(join(root, 'state.json')), true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('resolveProjectRoot walks to .git when present', () => {
  const root = makeTempDir()
  try {
    const repo = join(root, 'repo')
    const nested = join(repo, 'a', 'b')
    mkdirSync(join(repo, '.git'), { recursive: true })
    mkdirSync(nested, { recursive: true })
    assert.equal(resolveProjectRoot(nested), resolveProjectRoot(repo))
    const bare = join(root, 'bare')
    mkdirSync(bare)
    assert.equal(resolveProjectRoot(bare), bare)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('SkillStore persists and resets a custom skill tree', async () => {
  const root = makeTempDir()
  try {
    const store = new SkillStore(root)
    assert.deepEqual(store.getTree(), { custom: false, groups: [], placements: {}, orders: {} })
    const tree = {
      groups: [{ id: 'group:cat:managed', name: 'Mine', parentId: null, defaultCategory: 'managed' }],
      placements: { demo: 'group:cat:managed' },
      orders: { root: ['group:cat:managed'], 'group:cat:managed': ['skill:demo'] },
    }
    await store.setTree(tree)
    const reloaded = new SkillStore(root)
    assert.deepEqual(reloaded.getTree(), { custom: true, ...tree })
    await reloaded.resetTree()
    assert.deepEqual(reloaded.getTree(), { custom: false, groups: [], placements: {}, orders: {} })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
