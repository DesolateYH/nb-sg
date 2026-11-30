import { describe, it, expect } from 'vitest'
import { R8D1808, r8d1808Of, r8d1808Line, r8d1808Level, isR8D1808, r8d1808Ids } from '../shared/social/npcR8d1808'

describe('NPC 沉稳格', () => {
  it('每人都有沉稳格记录', () => {
    for (const key of Object.keys(R8D1808)) {
      const v = r8d1808Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1808Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1808)[0]
    const v = r8d1808Of(key)!
    v.text = '污染'
    expect(r8d1808Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1808Of(bad)).toBeNull()
      expect(r8d1808Line(bad)).toBe('')
      expect(r8d1808Level(bad)).toBe(0)
      expect(isR8D1808(bad)).toBe(false)
    }
  })

  it('r8d1808Ids 与表键一致', () => {
    expect(r8d1808Ids()).toEqual(Object.keys(R8D1808))
  })

  it('r8d1808Level / isR8D1808 一致', () => {
    for (const key of Object.keys(R8D1808)) expect(r8d1808Level(key)).toBe(r8d1808Of(key)!.level)
    const hit = Object.keys(R8D1808).find((k) => r8d1808Level(k) >= 3)!
    expect(isR8D1808(hit)).toBe(true)
    expect(isR8D1808('nope')).toBe(false)
  })

  it('r8d1808Line 含文字', () => {
    const key = Object.keys(R8D1808)[0]
    expect(r8d1808Line(key)).toContain(r8d1808Of(key)!.text)
  })
})
