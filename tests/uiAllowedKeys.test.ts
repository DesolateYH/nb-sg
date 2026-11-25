import { describe, it, expect } from 'vitest'
import { KEY } from '../client/input/Keys'
import { UI_ALLOWED_KEYS } from '../client/input/uiAllowedKeys'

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
