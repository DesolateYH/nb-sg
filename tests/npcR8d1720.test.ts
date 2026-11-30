import { describe, it, expect } from 'vitest'
import { R8D1720, r8d1720Of, r8d1720Line, r8d1720Level, isR8D1720, r8d1720Ids } from '../shared/social/npcR8d1720'

describe('NPC 刻苦品', () => {
  it('每人都有刻苦品记录', () => {
    for (const key of Object.keys(R8D1720)) {
      const v = r8d1720Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1720Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1720)[0]
    const v = r8d1720Of(key)!
    v.text = '污染'
    expect(r8d1720Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1720Of(bad)).toBeNull()
      expect(r8d1720Line(bad)).toBe('')
      expect(r8d1720Level(bad)).toBe(0)
      expect(isR8D1720(bad)).toBe(false)
    }
  })

  it('r8d1720Ids 与表键一致', () => {
    expect(r8d1720Ids()).toEqual(Object.keys(R8D1720))
  })

  it('r8d1720Level / isR8D1720 一致', () => {
    for (const key of Object.keys(R8D1720)) expect(r8d1720Level(key)).toBe(r8d1720Of(key)!.level)
    const hit = Object.keys(R8D1720).find((k) => r8d1720Level(k) >= 5)!
    expect(isR8D1720(hit)).toBe(true)
    expect(isR8D1720('nope')).toBe(false)
  })

  it('r8d1720Line 含文字', () => {
    const key = Object.keys(R8D1720)[0]
    expect(r8d1720Line(key)).toContain(r8d1720Of(key)!.text)
  })
})
