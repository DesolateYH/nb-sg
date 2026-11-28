import { describe, it, expect } from 'vitest'
import { R8D0383, r8d0383Of, r8d0383Line, r8d0383Level, isR8D0383, r8d0383Ids } from '../shared/social/npcR8d0383'

describe('NPC 勤俭心', () => {
  it('每人都有勤俭心记录', () => {
    for (const key of Object.keys(R8D0383)) {
      const v = r8d0383Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0383Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0383)[0]
    const v = r8d0383Of(key)!
    v.text = '污染'
    expect(r8d0383Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0383Of(bad)).toBeNull()
      expect(r8d0383Line(bad)).toBe('')
      expect(r8d0383Level(bad)).toBe(0)
      expect(isR8D0383(bad)).toBe(false)
    }
  })

  it('r8d0383Ids 与表键一致', () => {
    expect(r8d0383Ids()).toEqual(Object.keys(R8D0383))
  })

  it('r8d0383Level / isR8D0383 一致', () => {
    for (const key of Object.keys(R8D0383)) expect(r8d0383Level(key)).toBe(r8d0383Of(key)!.level)
    const hit = Object.keys(R8D0383).find((k) => r8d0383Level(k) >= 3)!
    expect(isR8D0383(hit)).toBe(true)
    expect(isR8D0383('nope')).toBe(false)
  })

  it('r8d0383Line 含文字', () => {
    const key = Object.keys(R8D0383)[0]
    expect(r8d0383Line(key)).toContain(r8d0383Of(key)!.text)
  })
})
