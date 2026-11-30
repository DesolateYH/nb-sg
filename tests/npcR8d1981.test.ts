import { describe, it, expect } from 'vitest'
import { R8D1981, r8d1981Of, r8d1981Line, r8d1981Level, isR8D1981, r8d1981Ids } from '../shared/social/npcR8d1981'

describe('NPC 体贴怀', () => {
  it('每人都有体贴怀记录', () => {
    for (const key of Object.keys(R8D1981)) {
      const v = r8d1981Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1981Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1981)[0]
    const v = r8d1981Of(key)!
    v.text = '污染'
    expect(r8d1981Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1981Of(bad)).toBeNull()
      expect(r8d1981Line(bad)).toBe('')
      expect(r8d1981Level(bad)).toBe(0)
      expect(isR8D1981(bad)).toBe(false)
    }
  })

  it('r8d1981Ids 与表键一致', () => {
    expect(r8d1981Ids()).toEqual(Object.keys(R8D1981))
  })

  it('r8d1981Level / isR8D1981 一致', () => {
    for (const key of Object.keys(R8D1981)) expect(r8d1981Level(key)).toBe(r8d1981Of(key)!.level)
    const hit = Object.keys(R8D1981).find((k) => r8d1981Level(k) >= 1)!
    expect(isR8D1981(hit)).toBe(true)
    expect(isR8D1981('nope')).toBe(false)
  })

  it('r8d1981Line 含文字', () => {
    const key = Object.keys(R8D1981)[0]
    expect(r8d1981Line(key)).toContain(r8d1981Of(key)!.text)
  })
})
