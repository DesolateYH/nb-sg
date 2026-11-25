import { describe, it, expect } from 'vitest'
import { KEY } from '../client/input/Keys'
import {
  UI_ALLOWED_KEYS, isUiAllowed, uiKeyAction, uiKeyHints, uiAllowedAudit,
  hostileKeyVariants,
} from '../client/input/uiAllowedKeys'

describe('isUiAllowed 坏键码守门', () => {
  it('合法 code 与集合一致', () => {
    expect(isUiAllowed(KEY.chat)).toBe(true)
    expect(isUiAllowed(KEY.menu)).toBe(true)
    expect(isUiAllowed(KEY.useMedicine)).toBe(false)
  })

  it('非字符串 / 空串 / 原型链键一律不放行', () => {
    for (const bad of [null, undefined, 42, NaN, true, {}, [], '', 'toString', '__proto__', 'constructor']) {
      expect(isUiAllowed(bad)).toBe(false)
    }
  })

  it('仅大小写不同的键不算放行', () => {
    expect(isUiAllowed('enter')).toBe(false)
    expect(isUiAllowed('ENTER')).toBe(false)
    expect(isUiAllowed(' enter')).toBe(false)
  })
})

describe('uiKeyAction 键位动作映射', () => {
  it('六个放行键各自映射到自己的动作名', () => {
    expect(uiKeyAction(KEY.chat)).toBe('打开聊天')
    expect(uiKeyAction(KEY.cancel)).toBe('取消 / 关闭')
    expect(uiKeyAction(KEY.menu)).toBe('打开菜单')
    expect(uiKeyAction(KEY.bag)).toBe('打开背包')
    expect(uiKeyAction(KEY.shop)).toBe('与 NPC 交易')
    expect(uiKeyAction(KEY.map)).toBe('打开世界地图')
  })

  it('游戏动作键与坏输入没有动作映射', () => {
    for (const bad of [KEY.slots[0], KEY.useMedicine, KEY.stop, 'toString', null, 42]) {
      expect(uiKeyAction(bad)).toBeNull()
    }
  })
})

describe('uiKeyHints 提示行', () => {
  it('按固定顺序给出六条「键位 + 动作」提示', () => {
    expect(uiKeyHints()).toEqual([
      'Enter 打开聊天',
      'Escape 取消 / 关闭',
      'Tab 打开菜单',
      'F2 打开背包',
      'KeyE 与 NPC 交易',
      'KeyM 打开世界地图',
    ])
  })

  it('提示行与集合同源：每条的键都在放行集合里且动作名一致', () => {
    const hints = uiKeyHints()
    expect(Object.isFrozen(hints)).toBe(true)
    for (const line of hints) {
      const code = line.split(' ')[0]
      expect(isUiAllowed(code)).toBe(true)
      expect(line).toBe(`${code} ${uiKeyAction(code)}`)
    }
  })
})

describe('hostileKeyVariants 坏键派生', () => {
  it('大小写与后缀变体从每个放行键现算，不再手写几个代表', () => {
    const bad = hostileKeyVariants()
    for (const code of UI_ALLOWED_KEYS) {
      for (const v of [code.toLowerCase(), code.toUpperCase(), `${code}X`]) {
        if (v !== code) expect(bad).toContain(v) // F2 之类的大小写变体就是它自己
      }
    }
    expect(bad).toContain('TAB')
    expect(bad).toContain('ENTER')
    expect(bad).toContain('__proto__')
    for (const code of UI_ALLOWED_KEYS) expect(bad).not.toContain(code)
  })
})

describe('uiAllowedAudit 键表不变量', () => {
  it('当前键表无违规', () => {
    expect(uiAllowedAudit()).toEqual([])
  })

  it('重复调用结果一致', () => {
    expect(uiAllowedAudit()).toEqual(uiAllowedAudit())
  })
})

/** UI 打开时仍放行的键位集合：只含开关 UI 自己那几个，不能漏、不能多。 */
describe('UI_ALLOWED_KEYS', () => {
  it('恰好覆盖六个 UI 开关键，从 KEY 现算不另抄字面量', () => {
    expect([...UI_ALLOWED_KEYS].sort()).toEqual([
      KEY.bag, KEY.cancel, KEY.chat, KEY.map, KEY.menu, KEY.shop,
    ].sort())
  })

  it('游戏动作键一个都不放行', () => {
    for (const code of [...KEY.slots, KEY.stop, KEY.useMedicine, KEY.pickup]) {
      expect(UI_ALLOWED_KEYS.has(code)).toBe(false)
    }
  })

  it('集合冻结且元素都是 KEY 里出现过的 code', () => {
    expect(Object.isFrozen(UI_ALLOWED_KEYS)).toBe(true)
    // Object.freeze 不冻 Set 内部数据；add/delete 必须显式拒绝，否则输入闸可被改脏。
    expect(() => (UI_ALLOWED_KEYS as Set<string>).add('KeyW')).toThrow()
    expect(() => (UI_ALLOWED_KEYS as Set<string>).delete(KEY.chat)).toThrow()
    expect(UI_ALLOWED_KEYS.has('KeyW')).toBe(false)
    expect(UI_ALLOWED_KEYS.has(KEY.chat)).toBe(true)
    const all = new Set<string>([
      ...Object.values(KEY).flatMap((v) => (Array.isArray(v) ? v : [v])),
    ])
    for (const code of UI_ALLOWED_KEYS) expect(all.has(code)).toBe(true)
  })
})
