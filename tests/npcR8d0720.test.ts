import { describe, it, expect } from 'vitest'
import { R8D0720, r8d0720Of, r8d0720Line, r8d0720Level, isR8D0720, r8d0720Ids } from '../shared/social/npcR8d0720'

describe('NPC 刻苦骨', () => {
  it('每人都有刻苦骨记录', () => {
    for (const key of Object.keys(R8D0720)) {
      const v = r8d0720Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0720Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0720)[0]
    const v = r8d0720Of(key)!
    v.text = '污染'
    expect(r8d0720Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0720Of(bad)).toBeNull()
      expect(r8d0720Line(bad)).toBe('')
      expect(r8d0720Level(bad)).toBe(0)
      expect(isR8D0720(bad)).toBe(false)
    }
  })

  it('r8d0720Ids 与表键一致', () => {
    expect(r8d0720Ids()).toEqual(Object.keys(R8D0720))
  })

  it('r8d0720Level / isR8D0720 一致', () => {
    for (const key of Object.keys(R8D0720)) expect(r8d0720Level(key)).toBe(r8d0720Of(key)!.level)
    const hit = Object.keys(R8D0720).find((k) => r8d0720Level(k) >= 5)!
    expect(isR8D0720(hit)).toBe(true)
    expect(isR8D0720('nope')).toBe(false)
  })

  it('r8d0720Line 含文字', () => {
    const key = Object.keys(R8D0720)[0]
    expect(r8d0720Line(key)).toContain(r8d0720Of(key)!.text)
  })
})
