import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Menu } from '../client/ui/Menu'
import { Keys } from '../client/input/Keys'
import { sfx } from '../client/audio/sfx'

class FakeElement extends EventTarget {
  hidden = true
  value = ''
  checked = false
  dataset: Record<string, string> = {}
  textContent = ''
  writes = 0
  private html = ''
  queries = new Map<string, FakeElement[]>()

  get innerHTML(): string { return this.html }
  set innerHTML(v: string) { this.writes++; this.html = v }
  querySelectorAll(selector: string): FakeElement[] { return this.queries.get(selector) ?? [] }
  querySelector(selector: string): FakeElement | null {
    return this.queries.get(selector)?.[0] ?? null
  }
  setAttribute(): void {}
}

function fire(target: FakeElement, type: string, source: FakeElement): void {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'target', { value: source })
  target.dispatchEvent(event)
}

describe('音量滑块连续拖动', () => {
  let body: FakeElement
  let label: FakeElement
  let volume: FakeElement

  beforeEach(() => {
    const root = new FakeElement()
    body = new FakeElement()
    const bar = new FakeElement()
    const tab = new FakeElement()
    tab.dataset.tab = 'char'
    bar.queries.set('[data-tab]', [tab])
    bar.queries.set('[data-open]', [])
    bar.queries.set('[data-act]', [])
    label = new FakeElement()
    body.queries.set('[data-volume-label]', [label])
    const nodes: Record<string, FakeElement> = {
      menu: root, 'menu-body': body, taskbar: bar, 'menu-close': new FakeElement(),
    }
    vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    vi.spyOn(sfx, 'play').mockImplementation(() => {})

    volume = new FakeElement()
    volume.dataset.set = 'volume'
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('每次 input 都生效，但不整页重画（否则拖动中的 input 被摘掉，后面几步全丢）', () => {
    const settingsFn = vi.fn()
    const menu = new Menu(new Keys(), vi.fn())
    menu.onSettingsChange(settingsFn)
    menu.update({} as never)
    menu.open('sys')
    const writesAfterOpen = body.writes
    settingsFn.mockClear()

    volume.value = '25'
    fire(body, 'input', volume)
    volume.value = '60'
    fire(body, 'input', volume)
    volume.value = '90'
    fire(body, 'input', volume)

    expect(body.writes).toBe(writesAfterOpen)
    expect(settingsFn).toHaveBeenCalledTimes(3)
    expect(settingsFn.mock.calls[2][0].volume).toBe(0.9)
    expect(label.textContent).toBe('90%')
  })

  it('设置页不读快照数据：10Hz 的 update 不再整页重绘把拖动打断', () => {
    const menu = new Menu(new Keys(), vi.fn())
    menu.update({} as never)
    menu.open('sys')
    const before = body.writes
    menu.update({} as never)
    menu.update({} as never)
    expect(body.writes).toBe(before)
  })
})
