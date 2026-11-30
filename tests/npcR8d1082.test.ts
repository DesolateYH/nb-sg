import { describe, it, expect } from 'vitest'
import { R8D1082, r8d1082Of, r8d1082Line, r8d1082Level, isR8D1082, r8d1082Ids } from '../shared/social/npcR8d1082'

describe('NPC 周到志', () => {
  it('每人都有周到志记录', () => {
    for (const key of Object.keys(R8D1082)) {
      const v = r8d1082Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1082Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1082)[0]
    const v = r8d1082Of(key)!
    v.text = '污染'
    expect(r8d1082Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1082Of(bad)).toBeNull()
      expect(r8d1082Line(bad)).toBe('')
      expect(r8d1082Level(bad)).toBe(0)
      expect(isR8D1082(bad)).toBe(false)
    }
  })

  it('r8d1082Ids 与表键一致', () => {
    expect(r8d1082Ids()).toEqual(Object.keys(R8D1082))
  })

  it('r8d1082Level / isR8D1082 一致', () => {
    for (const key of Object.keys(R8D1082)) expect(r8d1082Level(key)).toBe(r8d1082Of(key)!.level)
    const hit = Object.keys(R8D1082).find((k) => r8d1082Level(k) >= 2)!
    expect(isR8D1082(hit)).toBe(true)
    expect(isR8D1082('nope')).toBe(false)
  })

  it('r8d1082Line 含文字', () => {
    const key = Object.keys(R8D1082)[0]
    expect(r8d1082Line(key)).toContain(r8d1082Of(key)!.text)
  })
})
