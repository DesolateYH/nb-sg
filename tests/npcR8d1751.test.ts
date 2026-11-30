import { describe, it, expect } from 'vitest'
import { R8D1751, r8d1751Of, r8d1751Line, r8d1751Level, isR8D1751, r8d1751Ids } from '../shared/social/npcR8d1751'

describe('NPC 正直品', () => {
  it('每人都有正直品记录', () => {
    for (const key of Object.keys(R8D1751)) {
      const v = r8d1751Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1751Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1751)[0]
    const v = r8d1751Of(key)!
    v.text = '污染'
    expect(r8d1751Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1751Of(bad)).toBeNull()
      expect(r8d1751Line(bad)).toBe('')
      expect(r8d1751Level(bad)).toBe(0)
      expect(isR8D1751(bad)).toBe(false)
    }
  })

  it('r8d1751Ids 与表键一致', () => {
    expect(r8d1751Ids()).toEqual(Object.keys(R8D1751))
  })

  it('r8d1751Level / isR8D1751 一致', () => {
    for (const key of Object.keys(R8D1751)) expect(r8d1751Level(key)).toBe(r8d1751Of(key)!.level)
    const hit = Object.keys(R8D1751).find((k) => r8d1751Level(k) >= 1)!
    expect(isR8D1751(hit)).toBe(true)
    expect(isR8D1751('nope')).toBe(false)
  })

  it('r8d1751Line 含文字', () => {
    const key = Object.keys(R8D1751)[0]
    expect(r8d1751Line(key)).toContain(r8d1751Of(key)!.text)
  })
})
