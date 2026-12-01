import { describe, it, expect } from 'vitest'
import { R8D2219, r8d2219Of, r8d2219Line, r8d2219Level, isR8D2219, r8d2219Ids } from '../shared/social/npcR8d2219'

describe('NPC 勤快态', () => {
  it('每人都有勤快态记录', () => {
    for (const key of Object.keys(R8D2219)) {
      const v = r8d2219Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2219Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2219)[0]
    const v = r8d2219Of(key)!
    v.text = '污染'
    expect(r8d2219Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2219Of(bad)).toBeNull()
      expect(r8d2219Line(bad)).toBe('')
      expect(r8d2219Level(bad)).toBe(0)
      expect(isR8D2219(bad)).toBe(false)
    }
  })

  it('r8d2219Ids 与表键一致', () => {
    expect(r8d2219Ids()).toEqual(Object.keys(R8D2219))
  })

  it('r8d2219Level / isR8D2219 一致', () => {
    for (const key of Object.keys(R8D2219)) expect(r8d2219Level(key)).toBe(r8d2219Of(key)!.level)
    const hit = Object.keys(R8D2219).find((k) => r8d2219Level(k) >= 4)!
    expect(isR8D2219(hit)).toBe(true)
    expect(isR8D2219('nope')).toBe(false)
  })

  it('r8d2219Line 含文字', () => {
    const key = Object.keys(R8D2219)[0]
    expect(r8d2219Line(key)).toContain(r8d2219Of(key)!.text)
  })
})
