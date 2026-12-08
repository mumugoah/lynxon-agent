import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import * as HostEntry from '../lib/index.js'

interface LoadedModule {
  id: string
  exports: {
    apply: (ctx: { slots: FakeSlots; on?: (event: string, listener: () => void) => void }) => void
    inject: string[]
  }
}

interface FakeSlots {
  inject: (slotName: string, factory: () => () => void) => void
  register: (
    options: { name: string; key?: string; priority?: number },
    component: () => unknown,
  ) => () => void
}

const originalWindow = (globalThis as { window?: unknown }).window

afterEach(() => {
  if (originalWindow === undefined) {
    delete (globalThis as { window?: unknown }).window
  } else {
    (globalThis as { window?: unknown }).window = originalWindow
  }
})

function loadClientModule(): LoadedModule {
  const loaded: LoadedModule[] = []
  ;(globalThis as { window: unknown }).window = {
    __ModuleLoader__: {
      load(entry: { id: string; factory: () => LoadedModule['exports'] }) {
        loaded.push({ id: entry.id, exports: entry.factory() })
      },
    },
  }
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  new Function(source)()
  expect(loaded).toHaveLength(1)
  return loaded[0]!
}

describe('@local/lynxon-ui', () => {
  it('exports a no-op host apply function and valid client manifest', () => {
    expect(typeof HostEntry.apply).toBe('function')
    expect(HostEntry.apply()).toBeUndefined()

    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      name: string
      exports: Record<string, string>
      dsh?: { client?: { platform?: string; inject?: string[] } }
    }
    expect(pkg.name).toBe('@local/lynxon-ui')
    expect(pkg.exports['.']).toBe('./lib/index.js')
    expect(pkg.exports['./client']).toBe('./lib/client.js')
    expect(pkg.dsh?.client?.platform).toBe('web')
    expect(pkg.dsh?.client?.inject).toContain('@deepseek-ai/dsh-client-ui-renderer')
  })

  it('registers a priority -1 null renderer for conversation.chat.node context key', () => {
    const mod = loadClientModule()
    expect(mod.id).toBe('@local/lynxon-ui')
    expect(mod.exports.inject).toEqual(['slots'])

    const injectedSlots: string[] = []
    const registrations: Array<{
      options: { name: string; key?: string; priority?: number }
      component: () => unknown
    }> = []
    let disposed = false

    const slots: FakeSlots = {
      inject(slotName, factory) {
        injectedSlots.push(slotName)
        const dispose = factory()
        dispose()
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {
          disposed = true
        }
      },
    }

    mod.exports.apply({ slots })

    expect(injectedSlots).toEqual(['conversation.chat.node'])
    expect(registrations).toHaveLength(1)
    expect(registrations[0]!.options).toEqual({
      name: 'conversation.chat.node',
      key: 'context',
      priority: -1,
    })
    expect(registrations[0]!.component()).toBeNull()
    expect(disposed).toBe(true)
  })

  it('injects and cleans up the empty process-group hiding stylesheet when document is available', () => {
    const mod = loadClientModule()
    const appended: Array<{ id: string; textContent: string; remove: () => void }> = []
    let removed = false
    const originalDocument = (globalThis as { document?: unknown }).document
    ;(globalThis as { document: unknown }).document = {
      head: {
        appendChild(node: { id: string; textContent: string; remove: () => void }) {
          appended.push(node)
        },
      },
      getElementById(id: string) {
        return appended.find(item => item.id === id) ?? null
      },
      createElement() {
        return {
          id: '',
          textContent: '',
          remove() {
            removed = true
          },
        }
      },
    }

    try {
      const disposeHandlers: Array<() => void> = []
      mod.exports.apply({
        slots: {
          inject: (_name, factory) => { factory() },
          register: () => () => {},
        },
        on(event, listener) {
          if (event === 'dispose') disposeHandlers.push(listener)
        },
      })

      expect(appended).toHaveLength(1)
      expect(appended[0]!.id).toBe('local-lynxon-ui-style')
      expect(appended[0]!.textContent).toContain('[data-chat-flow-kind="context"]')
      expect(appended[0]!.textContent).toContain('[data-step-process]')
      expect(removed).toBe(false)

      for (const listener of disposeHandlers) listener()
      expect(removed).toBe(true)
    } finally {
      if (originalDocument === undefined) {
        delete (globalThis as { document?: unknown }).document
      } else {
        (globalThis as { document?: unknown }).document = originalDocument
      }
    }
  })
})
