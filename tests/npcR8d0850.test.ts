import { describe, it, expect } from 'vitest'
import { R8D0850, r8d0850Of, r8d0850Line, r8d0850Level, isR8D0850, r8d0850Ids } from '../shared/social/npcR8d0850'

describe('NPC 世故胆', () => {
  it('每人都有世故胆记录', () => {
    for (const key of Object.keys(R8D0850)) {
      const v = r8d0850Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0850Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0850)[0]
    const v = r8d0850Of(key)!
    v.text = '污染'
    expect(r8d0850Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0850Of(bad)).toBeNull()
      expect(r8d0850Line(bad)).toBe('')
      expect(r8d0850Level(bad)).toBe(0)
      expect(isR8D0850(bad)).toBe(false)
    }
  })

  it('r8d0850Ids 与表键一致', () => {
    expect(r8d0850Ids()).toEqual(Object.keys(R8D0850))
  })

  it('r8d0850Level / isR8D0850 一致', () => {
    for (const key of Object.keys(R8D0850)) expect(r8d0850Level(key)).toBe(r8d0850Of(key)!.level)
    const hit = Object.keys(R8D0850).find((k) => r8d0850Level(k) >= 5)!
    expect(isR8D0850(hit)).toBe(true)
    expect(isR8D0850('nope')).toBe(false)
  })

  it('r8d0850Line 含文字', () => {
    const key = Object.keys(R8D0850)[0]
    expect(r8d0850Line(key)).toContain(r8d0850Of(key)!.text)
  })
})
