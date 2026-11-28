import { describe, it, expect } from 'vitest'
import { R8D0273, r8d0273Of, r8d0273Line, r8d0273Level, isR8D0273, r8d0273Ids } from '../shared/social/npcR8d0273'

describe('NPC 豪迈性', () => {
  it('每人都有豪迈性记录', () => {
    for (const key of Object.keys(R8D0273)) {
      const v = r8d0273Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0273Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0273)[0]
    const v = r8d0273Of(key)!
    v.text = '污染'
    expect(r8d0273Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0273Of(bad)).toBeNull()
      expect(r8d0273Line(bad)).toBe('')
      expect(r8d0273Level(bad)).toBe(0)
      expect(isR8D0273(bad)).toBe(false)
    }
  })

  it('r8d0273Ids 与表键一致', () => {
    expect(r8d0273Ids()).toEqual(Object.keys(R8D0273))
  })

  it('r8d0273Level / isR8D0273 一致', () => {
    for (const key of Object.keys(R8D0273)) expect(r8d0273Level(key)).toBe(r8d0273Of(key)!.level)
    const hit = Object.keys(R8D0273).find((k) => r8d0273Level(k) >= 3)!
    expect(isR8D0273(hit)).toBe(true)
    expect(isR8D0273('nope')).toBe(false)
  })

  it('r8d0273Line 含文字', () => {
    const key = Object.keys(R8D0273)[0]
    expect(r8d0273Line(key)).toContain(r8d0273Of(key)!.text)
  })
})
