import { describe, it, expect } from 'vitest'
import { R8D0089, r8d0089Of, r8d0089Line, r8d0089Level, isR8D0089, r8d0089Ids } from '../shared/social/npcR8d0089'

describe('NPC 守信度', () => {
  it('每人都有守信度记录', () => {
    for (const key of Object.keys(R8D0089)) {
      const v = r8d0089Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0089Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0089)[0]
    const v = r8d0089Of(key)!
    v.text = '污染'
    expect(r8d0089Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0089Of(bad)).toBeNull()
      expect(r8d0089Line(bad)).toBe('')
      expect(r8d0089Level(bad)).toBe(0)
      expect(isR8D0089(bad)).toBe(false)
    }
  })

  it('r8d0089Ids 与表键一致', () => {
    expect(r8d0089Ids()).toEqual(Object.keys(R8D0089))
  })

  it('r8d0089Level / isR8D0089 一致', () => {
    for (const key of Object.keys(R8D0089)) expect(r8d0089Level(key)).toBe(r8d0089Of(key)!.level)
    const hit = Object.keys(R8D0089).find((k) => r8d0089Level(k) >= 4)!
    expect(isR8D0089(hit)).toBe(true)
    expect(isR8D0089('nope')).toBe(false)
  })

  it('r8d0089Line 含文字', () => {
    const key = Object.keys(R8D0089)[0]
    expect(r8d0089Line(key)).toContain(r8d0089Of(key)!.text)
  })
})
