import { describe, it, expect } from 'vitest'
import { R8D2045, r8d2045Of, r8d2045Line, r8d2045Level, isR8D2045, r8d2045Ids } from '../shared/social/npcR8d2045'

describe('NPC 警觉风', () => {
  it('每人都有警觉风记录', () => {
    for (const key of Object.keys(R8D2045)) {
      const v = r8d2045Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2045Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2045)[0]
    const v = r8d2045Of(key)!
    v.text = '污染'
    expect(r8d2045Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2045Of(bad)).toBeNull()
      expect(r8d2045Line(bad)).toBe('')
      expect(r8d2045Level(bad)).toBe(0)
      expect(isR8D2045(bad)).toBe(false)
    }
  })

  it('r8d2045Ids 与表键一致', () => {
    expect(r8d2045Ids()).toEqual(Object.keys(R8D2045))
  })

  it('r8d2045Level / isR8D2045 一致', () => {
    for (const key of Object.keys(R8D2045)) expect(r8d2045Level(key)).toBe(r8d2045Of(key)!.level)
    const hit = Object.keys(R8D2045).find((k) => r8d2045Level(k) >= 5)!
    expect(isR8D2045(hit)).toBe(true)
    expect(isR8D2045('nope')).toBe(false)
  })

  it('r8d2045Line 含文字', () => {
    const key = Object.keys(R8D2045)[0]
    expect(r8d2045Line(key)).toContain(r8d2045Of(key)!.text)
  })
})
