import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
test('client module registers its slots without touching browser APIs until apply', async () => {
  const React = {
    createElement() { throw new Error('not rendered in this test') },
    useState() { throw new Error('not rendered in this test') },
    useEffect() { throw new Error('not rendered in this test') },
    useMemo() { throw new Error('not rendered in this test') },
    useCallback() { throw new Error('not rendered in this test') },
    Fragment: Symbol('Fragment'),
  }
  const ReactDOM = { createPortal: value => value }
  const registrations = []
  const factories = []
  let loaded
  const window = {
    __ModuleLoader__: {
      load(spec) { loaded = spec },
    },
  }
  const document = {
    createElement() {
      return { setAttribute() {}, textContent: '', remove() {} }
    },
    head: { appendChild() {} },
  }
  const context = vm.createContext({
    window,
    document,
    fetch: () => Promise.reject(new Error('not used')),
    console,
    AbortController,
    setTimeout,
    clearTimeout,
  })
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  vm.runInContext(source, context, { filename: 'client.js' })
  assert.equal(loaded.id, '@whyitsy/dsh-skill-manager')
  const plugin = loaded.factory((id) => {
    if (id === 'react') return React
    if (id === 'react-dom') return ReactDOM
    throw new Error(`unexpected module ${id}`)
  })
  assert.equal(plugin.inject.includes('slots'), true)
  const t = key => key
  const fakeCtx = {
    layout: { panelInfo: { getSnapshot: () => ({ activePanelId: null }) }, selectPanel() {} },
    locale: {
      register() { factories.push('register') },
      bind() { return t },
    },
    slots: {
      inject(_name, callback) { callback() },
      register(options, component) { registrations.push({ options, component }) },
    },
    effect(fn) { fn() },
    workspaces: {},
    sessions: {},
    uiWorkspace: {},
  }
  plugin.apply(fakeCtx)
  assert.deepEqual(registrations.map(row => row.options.name), [
    'main',
    'sidebar.panellist',
    'conversation.composer.dock',
  ])
  assert.equal(registrations[0].options.key, 'skill-manager')
  assert.equal(registrations[1].options.id, 'skill-manager')
  assert.equal(registrations[2].options.id, 'skill-injection')
  assert.equal(typeof registrations[0].component, 'function')
  assert.equal(typeof registrations[2].component, 'function')
})
