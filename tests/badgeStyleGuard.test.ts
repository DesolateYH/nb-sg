import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Menu, type MenuView } from '../client/ui/Menu'
import { Keys } from '../client/input/Keys'
import { sfx } from '../client/audio/sfx'

/** 轻量 DOM 替身：这次要验的是 inline style 不被角标逻辑整段覆盖。 */
class El extends EventTarget {
  hidden = true
  innerHTML = ''
  dataset: Record<string, string> = {}
  attributes: Record<string, string> = {}
  queries = new Map<string, El[]>()
  querySelectorAll(selector: string): El[] { return this.queries.get(selector) ?? [] }
  setAttribute(name: string, value: string): void { this.attributes[name] = value }
  getAttribute(name: string): string | null { return this.attributes[name] ?? null }
  removeAttribute(name: string): void { delete this.attributes[name] }
}

/**
 * 红点脉冲只应改自己的 data-* 属性，不能整段覆盖按钮已有的 inline style。
 * 之前的写法 setAttribute('style', '--pulse-ms:...') 会把 left/color 一类既有样式抹掉。
 */
describe('菜单角标不覆盖按钮已有 inline style', () => {
  let root: El
  let body: El
  let bar: El
  let partyTab: El

  beforeEach(() => {
    root = new El()
    body = new El()
    bar = new El()
    partyTab = new El()
    partyTab.attributes.style = 'left:120px'
    root.queries.set('[data-tab="party"]', [partyTab])
    const nodes: Record<string, El> = {
      menu: root, 'menu-body': body, taskbar: bar, 'menu-close': new El(),
    }
    vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    vi.spyOn(sfx, 'play').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function view(): MenuView {
    return {
      inventory: [], wuzhu: 0, level: 1, nearSmith: false,
      bounty: null, invitedBy: 'u1', duelInvitedBy: null,
    } as unknown as MenuView
  }

  it('亮角标时保留既有 style，并用 data-* 表达紧急度', () => {
    const menu = new Menu(new Keys(), vi.fn())
    menu.update(view())

    expect(partyTab.attributes['data-badge']).toBe('1')
    expect(partyTab.attributes.style).toContain('left:120px')
    expect(partyTab.attributes['data-badge-urgency']).toBe('urgent')
  })

  it('灭角标时只清自己的 data-*，既有 style 仍在', () => {
    const menu = new Menu(new Keys(), vi.fn())
    menu.update(view())
    menu.update({ ...view(), invitedBy: null } as MenuView)

    expect(partyTab.attributes['data-badge']).toBeUndefined()
    expect(partyTab.attributes['data-badge-urgency']).toBeUndefined()
    expect(partyTab.attributes.style).toContain('left:120px')
  })
})
