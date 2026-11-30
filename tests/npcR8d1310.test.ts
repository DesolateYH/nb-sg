import { describe, it, expect } from 'vitest'
import { R8D1310, r8d1310Of, r8d1310Line, r8d1310Level, isR8D1310, r8d1310Ids } from '../shared/social/npcR8d1310'

describe('NPC 冷静念', () => {
  it('每人都有冷静念记录', () => {
    for (const key of Object.keys(R8D1310)) {
      const v = r8d1310Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1310Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1310)[0]
    const v = r8d1310Of(key)!
    v.text = '污染'
    expect(r8d1310Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1310Of(bad)).toBeNull()
      expect(r8d1310Line(bad)).toBe('')
      expect(r8d1310Level(bad)).toBe(0)
      expect(isR8D1310(bad)).toBe(false)
    }
  })

  it('r8d1310Ids 与表键一致', () => {
    expect(r8d1310Ids()).toEqual(Object.keys(R8D1310))
  })

  it('r8d1310Level / isR8D1310 一致', () => {
    for (const key of Object.keys(R8D1310)) expect(r8d1310Level(key)).toBe(r8d1310Of(key)!.level)
    const hit = Object.keys(R8D1310).find((k) => r8d1310Level(k) >= 5)!
    expect(isR8D1310(hit)).toBe(true)
    expect(isR8D1310('nope')).toBe(false)
  })

  it('r8d1310Line 含文字', () => {
    const key = Object.keys(R8D1310)[0]
    expect(r8d1310Line(key)).toContain(r8d1310Of(key)!.text)
  })
})
