import { describe, it, expect } from 'vitest'
import { R8D0219, r8d0219Of, r8d0219Line, r8d0219Level, isR8D0219, r8d0219Ids } from '../shared/social/npcR8d0219'

describe('NPC 勤快性', () => {
  it('每人都有勤快性记录', () => {
    for (const key of Object.keys(R8D0219)) {
      const v = r8d0219Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0219Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0219)[0]
    const v = r8d0219Of(key)!
    v.text = '污染'
    expect(r8d0219Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0219Of(bad)).toBeNull()
      expect(r8d0219Line(bad)).toBe('')
      expect(r8d0219Level(bad)).toBe(0)
      expect(isR8D0219(bad)).toBe(false)
    }
  })

  it('r8d0219Ids 与表键一致', () => {
    expect(r8d0219Ids()).toEqual(Object.keys(R8D0219))
  })

  it('r8d0219Level / isR8D0219 一致', () => {
    for (const key of Object.keys(R8D0219)) expect(r8d0219Level(key)).toBe(r8d0219Of(key)!.level)
    const hit = Object.keys(R8D0219).find((k) => r8d0219Level(k) >= 4)!
    expect(isR8D0219(hit)).toBe(true)
    expect(isR8D0219('nope')).toBe(false)
  })

  it('r8d0219Line 含文字', () => {
    const key = Object.keys(R8D0219)[0]
    expect(r8d0219Line(key)).toContain(r8d0219Of(key)!.text)
  })
})
