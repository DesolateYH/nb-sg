import { describe, it, expect } from 'vitest'
import { R8D1142, r8d1142Of, r8d1142Line, r8d1142Level, isR8D1142, r8d1142Ids } from '../shared/social/npcR8d1142'

describe('NPC 虚心情', () => {
  it('每人都有虚心情记录', () => {
    for (const key of Object.keys(R8D1142)) {
      const v = r8d1142Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1142Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1142)[0]
    const v = r8d1142Of(key)!
    v.text = '污染'
    expect(r8d1142Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1142Of(bad)).toBeNull()
      expect(r8d1142Line(bad)).toBe('')
      expect(r8d1142Level(bad)).toBe(0)
      expect(isR8D1142(bad)).toBe(false)
    }
  })

  it('r8d1142Ids 与表键一致', () => {
    expect(r8d1142Ids()).toEqual(Object.keys(R8D1142))
  })

  it('r8d1142Level / isR8D1142 一致', () => {
    for (const key of Object.keys(R8D1142)) expect(r8d1142Level(key)).toBe(r8d1142Of(key)!.level)
    const hit = Object.keys(R8D1142).find((k) => r8d1142Level(k) >= 2)!
    expect(isR8D1142(hit)).toBe(true)
    expect(isR8D1142('nope')).toBe(false)
  })

  it('r8d1142Line 含文字', () => {
    const key = Object.keys(R8D1142)[0]
    expect(r8d1142Line(key)).toContain(r8d1142Of(key)!.text)
  })
})
