import { describe, it, expect } from 'vitest'
import { R8D0478, r8d0478Of, r8d0478Line, r8d0478Level, isR8D0478, r8d0478Ids } from '../shared/social/npcR8d0478'

describe('NPC 真诚气', () => {
  it('每人都有真诚气记录', () => {
    for (const key of Object.keys(R8D0478)) {
      const v = r8d0478Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0478Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0478)[0]
    const v = r8d0478Of(key)!
    v.text = '污染'
    expect(r8d0478Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0478Of(bad)).toBeNull()
      expect(r8d0478Line(bad)).toBe('')
      expect(r8d0478Level(bad)).toBe(0)
      expect(isR8D0478(bad)).toBe(false)
    }
  })

  it('r8d0478Ids 与表键一致', () => {
    expect(r8d0478Ids()).toEqual(Object.keys(R8D0478))
  })

  it('r8d0478Level / isR8D0478 一致', () => {
    for (const key of Object.keys(R8D0478)) expect(r8d0478Level(key)).toBe(r8d0478Of(key)!.level)
    const hit = Object.keys(R8D0478).find((k) => r8d0478Level(k) >= 3)!
    expect(isR8D0478(hit)).toBe(true)
    expect(isR8D0478('nope')).toBe(false)
  })

  it('r8d0478Line 含文字', () => {
    const key = Object.keys(R8D0478)[0]
    expect(r8d0478Line(key)).toContain(r8d0478Of(key)!.text)
  })
})
