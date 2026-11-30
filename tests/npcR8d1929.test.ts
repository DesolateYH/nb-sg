import { describe, it, expect } from 'vitest'
import { R8D1929, r8d1929Of, r8d1929Line, r8d1929Level, isR8D1929, r8d1929Ids } from '../shared/social/npcR8d1929'

describe('NPC 忠厚怀', () => {
  it('每人都有忠厚怀记录', () => {
    for (const key of Object.keys(R8D1929)) {
      const v = r8d1929Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1929Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1929)[0]
    const v = r8d1929Of(key)!
    v.text = '污染'
    expect(r8d1929Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1929Of(bad)).toBeNull()
      expect(r8d1929Line(bad)).toBe('')
      expect(r8d1929Level(bad)).toBe(0)
      expect(isR8D1929(bad)).toBe(false)
    }
  })

  it('r8d1929Ids 与表键一致', () => {
    expect(r8d1929Ids()).toEqual(Object.keys(R8D1929))
  })

  it('r8d1929Level / isR8D1929 一致', () => {
    for (const key of Object.keys(R8D1929)) expect(r8d1929Level(key)).toBe(r8d1929Of(key)!.level)
    const hit = Object.keys(R8D1929).find((k) => r8d1929Level(k) >= 4)!
    expect(isR8D1929(hit)).toBe(true)
    expect(isR8D1929('nope')).toBe(false)
  })

  it('r8d1929Line 含文字', () => {
    const key = Object.keys(R8D1929)[0]
    expect(r8d1929Line(key)).toContain(r8d1929Of(key)!.text)
  })
})
