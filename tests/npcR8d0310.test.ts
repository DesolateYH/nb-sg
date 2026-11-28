import { describe, it, expect } from 'vitest'
import { R8D0310, r8d0310Of, r8d0310Line, r8d0310Level, isR8D0310, r8d0310Ids } from '../shared/social/npcR8d0310'

describe('NPC 冷静心', () => {
  it('每人都有冷静心记录', () => {
    for (const key of Object.keys(R8D0310)) {
      const v = r8d0310Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0310Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0310)[0]
    const v = r8d0310Of(key)!
    v.text = '污染'
    expect(r8d0310Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0310Of(bad)).toBeNull()
      expect(r8d0310Line(bad)).toBe('')
      expect(r8d0310Level(bad)).toBe(0)
      expect(isR8D0310(bad)).toBe(false)
    }
  })

  it('r8d0310Ids 与表键一致', () => {
    expect(r8d0310Ids()).toEqual(Object.keys(R8D0310))
  })

  it('r8d0310Level / isR8D0310 一致', () => {
    for (const key of Object.keys(R8D0310)) expect(r8d0310Level(key)).toBe(r8d0310Of(key)!.level)
    const hit = Object.keys(R8D0310).find((k) => r8d0310Level(k) >= 5)!
    expect(isR8D0310(hit)).toBe(true)
    expect(isR8D0310('nope')).toBe(false)
  })

  it('r8d0310Line 含文字', () => {
    const key = Object.keys(R8D0310)[0]
    expect(r8d0310Line(key)).toContain(r8d0310Of(key)!.text)
  })
})
