import { describe, it, expect } from 'vitest'
import { R8D1339, r8d1339Of, r8d1339Line, r8d1339Level, isR8D1339, r8d1339Ids } from '../shared/social/npcR8d1339'

describe('NPC 温和念', () => {
  it('每人都有温和念记录', () => {
    for (const key of Object.keys(R8D1339)) {
      const v = r8d1339Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1339Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1339)[0]
    const v = r8d1339Of(key)!
    v.text = '污染'
    expect(r8d1339Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1339Of(bad)).toBeNull()
      expect(r8d1339Line(bad)).toBe('')
      expect(r8d1339Level(bad)).toBe(0)
      expect(isR8D1339(bad)).toBe(false)
    }
  })

  it('r8d1339Ids 与表键一致', () => {
    expect(r8d1339Ids()).toEqual(Object.keys(R8D1339))
  })

  it('r8d1339Level / isR8D1339 一致', () => {
    for (const key of Object.keys(R8D1339)) expect(r8d1339Level(key)).toBe(r8d1339Of(key)!.level)
    const hit = Object.keys(R8D1339).find((k) => r8d1339Level(k) >= 4)!
    expect(isR8D1339(hit)).toBe(true)
    expect(isR8D1339('nope')).toBe(false)
  })

  it('r8d1339Line 含文字', () => {
    const key = Object.keys(R8D1339)[0]
    expect(r8d1339Line(key)).toContain(r8d1339Of(key)!.text)
  })
})
