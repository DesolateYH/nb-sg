import { describe, it, expect } from 'vitest'
import { R8D2850, r8d2850Of, r8d2850Line, r8d2850Level, isR8D2850, r8d2850Ids } from '../shared/social/npcR8d2850'

describe('NPC 世故肃', () => {
  it('每人都有世故肃记录', () => {
    for (const key of Object.keys(R8D2850)) {
      const v = r8d2850Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2850Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2850)[0]
    const v = r8d2850Of(key)!
    v.text = '污染'
    expect(r8d2850Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2850Of(bad)).toBeNull()
      expect(r8d2850Line(bad)).toBe('')
      expect(r8d2850Level(bad)).toBe(0)
      expect(isR8D2850(bad)).toBe(false)
    }
  })

  it('r8d2850Ids 与表键一致', () => {
    expect(r8d2850Ids()).toEqual(Object.keys(R8D2850))
  })

  it('r8d2850Level / isR8D2850 一致', () => {
    for (const key of Object.keys(R8D2850)) expect(r8d2850Level(key)).toBe(r8d2850Of(key)!.level)
    const hit = Object.keys(R8D2850).find((k) => r8d2850Level(k) >= 5)!
    expect(isR8D2850(hit)).toBe(true)
    expect(isR8D2850('nope')).toBe(false)
  })

  it('r8d2850Line 含文字', () => {
    const key = Object.keys(R8D2850)[0]
    expect(r8d2850Line(key)).toContain(r8d2850Of(key)!.text)
  })
})
