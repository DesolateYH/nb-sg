import { describe, it, expect } from 'vitest'
import { R8D0389, r8d0389Of, r8d0389Line, r8d0389Level, isR8D0389, r8d0389Ids } from '../shared/social/npcR8d0389'

describe('NPC 守信心', () => {
  it('每人都有守信心记录', () => {
    for (const key of Object.keys(R8D0389)) {
      const v = r8d0389Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0389Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0389)[0]
    const v = r8d0389Of(key)!
    v.text = '污染'
    expect(r8d0389Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0389Of(bad)).toBeNull()
      expect(r8d0389Line(bad)).toBe('')
      expect(r8d0389Level(bad)).toBe(0)
      expect(isR8D0389(bad)).toBe(false)
    }
  })

  it('r8d0389Ids 与表键一致', () => {
    expect(r8d0389Ids()).toEqual(Object.keys(R8D0389))
  })

  it('r8d0389Level / isR8D0389 一致', () => {
    for (const key of Object.keys(R8D0389)) expect(r8d0389Level(key)).toBe(r8d0389Of(key)!.level)
    const hit = Object.keys(R8D0389).find((k) => r8d0389Level(k) >= 4)!
    expect(isR8D0389(hit)).toBe(true)
    expect(isR8D0389('nope')).toBe(false)
  })

  it('r8d0389Line 含文字', () => {
    const key = Object.keys(R8D0389)[0]
    expect(r8d0389Line(key)).toContain(r8d0389Of(key)!.text)
  })
})
