import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Menu } from '../client/ui/Menu'
import { Keys } from '../client/input/Keys'
import { sfx } from '../client/audio/sfx'

/** 浏览器负责 DOM 查找与冒泡；这里仅保留本控件需要的节点接口。 */
class FakeElement extends EventTarget {
  hidden = true
  innerHTML = ''
  value = ''
  checked = false
  disabled = false
  dataset: Record<string, string> = {}
  attributes: Record<string, string> = {}
  queries = new Map<string, FakeElement[]>()

  querySelectorAll(selector: string): FakeElement[] { return this.queries.get(selector) ?? [] }
  setAttribute(name: string, value: string): void { this.attributes[name] = value }
  closest(selector: string): FakeElement | null {
    const name = /^\[data-([\w-]+)\]$/.exec(selector)?.[1]
      ?.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    return name && name in this.dataset ? this : null
  }
}

function fire(target: FakeElement, type: string, source = target): Event {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'target', { value: source })
  target.dispatchEvent(event)
  return event
}

/** 旧版本没有销毁入口；红阶段仍继续派发，断言实际残留行为。 */
function destroy(menu: Menu): void {
  ;(menu as Menu & { destroy?: () => void }).destroy?.()
}

describe('Menu 持久 DOM 的实例生命周期', () => {
  let root: FakeElement
  let body: FakeElement
  let bar: FakeElement
  let tab: FakeElement
  let open: FakeElement
  let action: FakeElement
  let close: FakeElement

  beforeEach(() => {
    root = new FakeElement()
    body = new FakeElement()
    bar = new FakeElement()
    tab = new FakeElement()
    tab.dataset.tab = 'char'
    open = new FakeElement()
    open.dataset.open = 'char'
    action = new FakeElement()
    action.dataset.act = 'use'
    close = new FakeElement()
    root.queries.set('[data-tab]', [tab])
    bar.queries.set('[data-open]', [open])
    bar.queries.set('[data-act]', [action])
    const nodes: Record<string, FakeElement> = {
      menu: root, 'menu-body': body, taskbar: bar, 'menu-close': close,
    }
    vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    vi.spyOn(sfx, 'play').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('同一 DOM 重建后一次物品操作只交给新实例', () => {
    const oldSend = vi.fn()
    const old = new Menu(new Keys(), oldSend)
    destroy(old)
    const currentSend = vi.fn()
    new Menu(new Keys(), currentSend)
    const item = new FakeElement()
    item.dataset.slot = '0'

    fire(body, 'click', item)

    expect(oldSend).not.toHaveBeenCalled()
    expect(currentSend).toHaveBeenCalledExactlyOnceWith({ t: 'useItem', slot: 0 })
  })

  it('同一 DOM 重建后任务栏动作只触发新回调', () => {
    const oldAct = vi.fn()
    const old = new Menu(new Keys(), vi.fn())
    old.onBarAction(oldAct)
    destroy(old)
    const currentAct = vi.fn()
    const current = new Menu(new Keys(), vi.fn())
    current.onBarAction(currentAct)

    fire(action, 'click')

    expect(oldAct).not.toHaveBeenCalled()
    expect(currentAct).toHaveBeenCalledExactlyOnceWith('use')
  })

  it('旧任务栏监听不再把新菜单的一次打开抵消成关闭', () => {
    const old = new Menu(new Keys(), vi.fn())
    destroy(old)
    const current = new Menu(new Keys(), vi.fn())

    fire(open, 'click')

    expect(current.isOpen).toBe(true)
  })

  it('标签与关闭按钮只改变新实例的输入屏蔽', () => {
    const oldKeys = new Keys()
    const old = new Menu(oldKeys, vi.fn())
    destroy(old)
    const currentKeys = new Keys()
    const current = new Menu(currentKeys, vi.fn())
    fire(tab, 'click')
    expect(oldKeys.uiActive).toBe(false)
    expect(currentKeys.uiActive).toBe(true)
    oldKeys.uiActive = true
    fire(close, 'click')
    expect(oldKeys.uiActive).toBe(true)
    expect(currentKeys.uiActive).toBe(false)
    expect(current.isOpen).toBe(false)
  })

  it('滑块和设置勾选不再通知已销毁的接收方', () => {
    const oldSettings = vi.fn()
    const old = new Menu(new Keys(), vi.fn())
    old.onSettingsChange(oldSettings)
    oldSettings.mockClear()
    destroy(old)
    const currentSettings = vi.fn()
    const current = new Menu(new Keys(), vi.fn())
    current.onSettingsChange(currentSettings)
    currentSettings.mockClear()
    const volume = new FakeElement()
    volume.dataset.set = 'volume'
    volume.value = '25'
    const minimap = new FakeElement()
    minimap.dataset.set = 'minimap'
    minimap.checked = false

    fire(body, 'input', volume)
    fire(body, 'change', minimap)

    expect(oldSettings).not.toHaveBeenCalled()
    expect(currentSettings).toHaveBeenCalledTimes(2)
    expect(currentSettings.mock.calls[0][0].volume).toBe(0.25)
    expect(currentSettings.mock.calls[1][0].minimap).toBe(false)
  })

  it('销毁后关闭菜单和任务栏、解除输入屏蔽，并移除右键监听', () => {
    const keys = new Keys()
    const menu = new Menu(keys, vi.fn())
    menu.open('bag')
    destroy(menu)

    expect(menu.isOpen).toBe(false)
    expect(bar.hidden).toBe(true)
    expect(keys.uiActive).toBe(false)
    expect(open.attributes['aria-selected']).toBe('false')
    expect(fire(root, 'contextmenu').defaultPrevented).toBe(false)
    expect(fire(bar, 'contextmenu').defaultPrevented).toBe(false)
  })

  it('重复销毁旧实例不会关掉替换实例的菜单和任务栏', () => {
    const old = new Menu(new Keys(), vi.fn())
    destroy(old)
    const current = new Menu(new Keys(), vi.fn())
    current.open('char')

    destroy(old)

    expect(current.isOpen).toBe(true)
    expect(bar.hidden).toBe(false)
  })
})
