import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY, Keys } from '../client/input/Keys'
import { ChatBox } from '../client/ui/ChatBox'
import { Menu } from '../client/ui/Menu'
import { sfx } from '../client/audio/sfx'

vi.mock('phaser', () => ({ default: { Scene: class {} } }))

import { GameScene } from '../client/scenes/GameScene'

/** 只保留 Menu / ChatBox 真正用到的节点接口。 */
class FakeElement extends EventTarget {
  hidden = true
  innerHTML = ''
  value = ''
  maxLength = 999
  checked = false
  disabled = false
  dataset: Record<string, string> = {}
  attributes: Record<string, string> = {}
  queries = new Map<string, FakeElement[]>()
  focused = false

  querySelectorAll(sel: string): FakeElement[] { return this.queries.get(sel) ?? [] }
  setAttribute(name: string, value: string): void { this.attributes[name] = value }
  getAttribute(name: string): string | null { return this.attributes[name] ?? null }
  closest(sel: string): FakeElement | null {
    const name = /^\[data-([\w-]+)\]$/.exec(sel)?.[1]
      ?.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
    return name && name in this.dataset ? this : null
  }
  focus(): void { this.focused = true }
  blur(): void { this.focused = false }
}

function keyEvent(code: string): Event {
  return Object.assign(new Event('keydown', { cancelable: true }), { code, repeat: false })
}

/**
 * 真实 Keys + 真实 Menu/ChatBox 接到 GameScene.handleKeys 上。
 * 场上其余输入/战斗入口都 stub 掉，只观测 handleKeys 有没有把战场键放出去。
 */
function integrated() {
  const root = new FakeElement()
  const body = new FakeElement()
  const bar = new FakeElement()
  const tab = new FakeElement()
  tab.dataset.tab = 'char'
  root.queries.set('[data-tab]', [tab])
  const openBtn = new FakeElement()
  openBtn.dataset.open = 'char'
  bar.queries.set('[data-open]', [openBtn])
  const input = new FakeElement()
  const nodes: Record<string, FakeElement> = {
    menu: root, 'menu-body': body, taskbar: bar, 'menu-close': new FakeElement(),
    'chat-input': input,
  }
  vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })

  const keys = new Keys()
  const target = new EventTarget()
  keys.attach(target)
  const menu = new Menu(keys, vi.fn())
  const chat = new ChatBox(vi.fn(), keys)

  const scene = new GameScene() as any
  scene.keys = keys
  scene.menu = menu
  scene.chat = chat
  scene.worldMap = { isOpen: false, toggle: vi.fn(), close: vi.fn(), open: vi.fn() }
  scene.useMedicine = vi.fn()
  scene.tryPickup = vi.fn()
  scene.interactHere = vi.fn()
  scene.pressSlot = vi.fn()
  scene.pendingCmd = null
  return { target, keys, menu, chat, scene, input }
}

describe('GameScene 键盘门闸与真实 UI 消费者集成', () => {
  beforeEach(() => {
    vi.spyOn(sfx, 'play').mockImplementation(() => {})
    vi.spyOn(sfx, 'resume').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('聊天时从任务栏开菜单再按 Enter 收聊天，菜单仍开着时游戏键不能落', () => {
    const { target, keys, menu, chat, scene } = integrated()

    chat.open()                       // Enter 开聊天：uiActive = true
    menu.toggle('char')               // 聊天输入框有焦点时点任务栏按钮也能开菜单
    expect(menu.isOpen).toBe(true)
    expect(chat.isOpen).toBe(true)
    chat.close()                      // 回输入框按 Enter 发出这句话：uiActive = false
    expect(chat.isOpen).toBe(false)
    expect(menu.isOpen).toBe(true)    // 菜单还明晃晃地开着
    expect(keys.uiActive).toBe(false) // ChatBox/Menu 双写留下的陈旧位

    target.dispatchEvent(keyEvent(KEY.useMedicine))
    scene.handleKeys()

    expect(scene.useMedicine).not.toHaveBeenCalled()
    keys.detach()
  })
})
