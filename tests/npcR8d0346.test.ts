import { describe, it, expect } from 'vitest'
import { R8D0346, r8d0346Of, r8d0346Line, r8d0346Level, isR8D0346, r8d0346Ids } from '../shared/social/npcR8d0346'

describe('NPC 机警心', () => {
  it('每人都有机警心记录', () => {
    for (const key of Object.keys(R8D0346)) {
      const v = r8d0346Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0346Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0346)[0]
    const v = r8d0346Of(key)!
    v.text = '污染'
    expect(r8d0346Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0346Of(bad)).toBeNull()
      expect(r8d0346Line(bad)).toBe('')
      expect(r8d0346Level(bad)).toBe(0)
      expect(isR8D0346(bad)).toBe(false)
    }
  })

  it('r8d0346Ids 与表键一致', () => {
    expect(r8d0346Ids()).toEqual(Object.keys(R8D0346))
  })

  it('r8d0346Level / isR8D0346 一致', () => {
    for (const key of Object.keys(R8D0346)) expect(r8d0346Level(key)).toBe(r8d0346Of(key)!.level)
    const hit = Object.keys(R8D0346).find((k) => r8d0346Level(k) >= 1)!
    expect(isR8D0346(hit)).toBe(true)
    expect(isR8D0346('nope')).toBe(false)
  })

  it('r8d0346Line 含文字', () => {
    const key = Object.keys(R8D0346)[0]
    expect(r8d0346Line(key)).toContain(r8d0346Of(key)!.text)
  })
})
