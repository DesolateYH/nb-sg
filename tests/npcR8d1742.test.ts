import { describe, it, expect } from 'vitest'
import { R8D1742, r8d1742Of, r8d1742Line, r8d1742Level, isR8D1742, r8d1742Ids } from '../shared/social/npcR8d1742'

describe('NPC 虚心品', () => {
  it('每人都有虚心品记录', () => {
    for (const key of Object.keys(R8D1742)) {
      const v = r8d1742Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1742Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1742)[0]
    const v = r8d1742Of(key)!
    v.text = '污染'
    expect(r8d1742Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1742Of(bad)).toBeNull()
      expect(r8d1742Line(bad)).toBe('')
      expect(r8d1742Level(bad)).toBe(0)
      expect(isR8D1742(bad)).toBe(false)
    }
  })

  it('r8d1742Ids 与表键一致', () => {
    expect(r8d1742Ids()).toEqual(Object.keys(R8D1742))
  })

  it('r8d1742Level / isR8D1742 一致', () => {
    for (const key of Object.keys(R8D1742)) expect(r8d1742Level(key)).toBe(r8d1742Of(key)!.level)
    const hit = Object.keys(R8D1742).find((k) => r8d1742Level(k) >= 2)!
    expect(isR8D1742(hit)).toBe(true)
    expect(isR8D1742('nope')).toBe(false)
  })

  it('r8d1742Line 含文字', () => {
    const key = Object.keys(R8D1742)[0]
    expect(r8d1742Line(key)).toContain(r8d1742Of(key)!.text)
  })
})
