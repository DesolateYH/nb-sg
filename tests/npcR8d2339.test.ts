import { describe, it, expect } from 'vitest'
import { R8D2339, r8d2339Of, r8d2339Line, r8d2339Level, isR8D2339, r8d2339Ids } from '../shared/social/npcR8d2339'

describe('NPC 温和魂', () => {
  it('每人都有温和魂记录', () => {
    for (const key of Object.keys(R8D2339)) {
      const v = r8d2339Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2339Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2339)[0]
    const v = r8d2339Of(key)!
    v.text = '污染'
    expect(r8d2339Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2339Of(bad)).toBeNull()
      expect(r8d2339Line(bad)).toBe('')
      expect(r8d2339Level(bad)).toBe(0)
      expect(isR8D2339(bad)).toBe(false)
    }
  })

  it('r8d2339Ids 与表键一致', () => {
    expect(r8d2339Ids()).toEqual(Object.keys(R8D2339))
  })

  it('r8d2339Level / isR8D2339 一致', () => {
    for (const key of Object.keys(R8D2339)) expect(r8d2339Level(key)).toBe(r8d2339Of(key)!.level)
    const hit = Object.keys(R8D2339).find((k) => r8d2339Level(k) >= 4)!
    expect(isR8D2339(hit)).toBe(true)
    expect(isR8D2339('nope')).toBe(false)
  })

  it('r8d2339Line 含文字', () => {
    const key = Object.keys(R8D2339)[0]
    expect(r8d2339Line(key)).toContain(r8d2339Of(key)!.text)
  })
})
