import { describe, it, expect } from 'vitest'
import { R8D1949, r8d1949Of, r8d1949Line, r8d1949Level, isR8D1949, r8d1949Ids } from '../shared/social/npcR8d1949'

describe('NPC 圆滑怀', () => {
  it('每人都有圆滑怀记录', () => {
    for (const key of Object.keys(R8D1949)) {
      const v = r8d1949Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1949Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1949)[0]
    const v = r8d1949Of(key)!
    v.text = '污染'
    expect(r8d1949Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1949Of(bad)).toBeNull()
      expect(r8d1949Line(bad)).toBe('')
      expect(r8d1949Level(bad)).toBe(0)
      expect(isR8D1949(bad)).toBe(false)
    }
  })

  it('r8d1949Ids 与表键一致', () => {
    expect(r8d1949Ids()).toEqual(Object.keys(R8D1949))
  })

  it('r8d1949Level / isR8D1949 一致', () => {
    for (const key of Object.keys(R8D1949)) expect(r8d1949Level(key)).toBe(r8d1949Of(key)!.level)
    const hit = Object.keys(R8D1949).find((k) => r8d1949Level(k) >= 4)!
    expect(isR8D1949(hit)).toBe(true)
    expect(isR8D1949('nope')).toBe(false)
  })

  it('r8d1949Line 含文字', () => {
    const key = Object.keys(R8D1949)[0]
    expect(r8d1949Line(key)).toContain(r8d1949Of(key)!.text)
  })
})
