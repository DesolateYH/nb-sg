import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY, Keys } from '../client/input/Keys'
import { ChatBox } from '../client/ui/ChatBox'
import { Menu } from '../client/ui/Menu'
import { sfx } from '../client/audio/sfx'

/**
 * UI 挡键闸的跨消费者集成：Menu 与 ChatBox 共用同一个 Keys，
 * 两块 UI 可以同时开着，关掉其中一块不能替另一块放行游戏键。
 */
class FakeEl extends EventTarget {
  hidden = true
  innerHTML = ''
  value = ''
  checked = false
  disabled = false
  focused = false
  dataset: Record<string, string> = {}
  attributes: Record<string, string> = {}
  queries = new Map<string, FakeEl[]>()

  querySelectorAll(selector: string): FakeEl[] { return this.queries.get(selector) ?? [] }
  setAttribute(name: string, value: string): void { this.attributes[name] = value }
  getAttribute(name: string): string | null { return this.attributes[name] ?? null }
  closest(selector: string): FakeEl | null {
    const name = /^\[data-([\w-]+)\]$/.exec(selector)?.[1]
      ?.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    return name && name in this.dataset ? this : null
  }
  focus(): void { this.focused = true }
  blur(): void { this.focused = false }
}

function keydown(init: Record<string, unknown> = {}): Event {
  return Object.assign(new Event('keydown', { bubbles: true, cancelable: true }), {
    key: '', isComposing: false, keyCode: 0, repeat: false, code: '', ...init,
  })
}

describe('Menu 与 ChatBox 共用 Keys 时的挡键闸', () => {
  let keys: Keys
  let menu: Menu
  let chat: ChatBox
  let chatInput: FakeEl
  let target: EventTarget

  beforeEach(() => {
    const root = new FakeEl()
    const body = new FakeEl()
    const bar = new FakeEl()
    const tab = new FakeEl()
    tab.dataset.tab = 'char'
    const open = new FakeEl()
    open.dataset.open = 'char'
    const action = new FakeEl()
    action.dataset.act = 'use'
    const close = new FakeEl()
    root.queries.set('[data-tab]', [tab])
    bar.queries.set('[data-open]', [open])
    bar.queries.set('[data-act]', [action])
    chatInput = new FakeEl()
    const nodes: Record<string, FakeEl> = {
      menu: root, 'menu-body': body, taskbar: bar, 'menu-close': close,
      'chat-input': chatInput,
    }
    vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    vi.spyOn(sfx, 'play').mockImplementation(() => {})

    keys = new Keys()
    menu = new Menu(keys, vi.fn())
    chat = new ChatBox(vi.fn(), keys)
    target = new EventTarget()
    keys.attach(target)
  })

  afterEach(() => {
    keys.detach()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function fireGameKey(code: string): void {
    target.dispatchEvent(keydown({ code }))
  }

  it('聊天框回车发送后收起，仍开着的菜单继续挡住游戏键', () => {
    menu.open('char')
    expect(keys.uiActive).toBe(true)
    chat.open()
    expect(keys.uiActive).toBe(true)

    // 真实 ChatBox 监听：Enter 发送并自行 close
    chatInput.value = '大家好'
    chatInput.dispatchEvent(keydown({ key: 'Enter' }))

    expect(chat.isOpen).toBe(false)
    expect(menu.isOpen).toBe(true)
    fireGameKey(KEY.useMedicine)
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('菜单关掉后仍开着的聊天框继续挡住游戏键', () => {
    chat.open()
    menu.open('bag')
    menu.close()

    expect(menu.isOpen).toBe(false)
    expect(chat.isOpen).toBe(true)
    fireGameKey(KEY.slots[0])
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
  })
})
