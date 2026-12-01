import { describe, it, expect } from 'vitest'
import { R8D2310, r8d2310Of, r8d2310Line, r8d2310Level, isR8D2310, r8d2310Ids } from '../shared/social/npcR8d2310'

describe('NPC 冷静魂', () => {
  it('每人都有冷静魂记录', () => {
    for (const key of Object.keys(R8D2310)) {
      const v = r8d2310Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2310Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2310)[0]
    const v = r8d2310Of(key)!
    v.text = '污染'
    expect(r8d2310Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2310Of(bad)).toBeNull()
      expect(r8d2310Line(bad)).toBe('')
      expect(r8d2310Level(bad)).toBe(0)
      expect(isR8D2310(bad)).toBe(false)
    }
  })

  it('r8d2310Ids 与表键一致', () => {
    expect(r8d2310Ids()).toEqual(Object.keys(R8D2310))
  })

  it('r8d2310Level / isR8D2310 一致', () => {
    for (const key of Object.keys(R8D2310)) expect(r8d2310Level(key)).toBe(r8d2310Of(key)!.level)
    const hit = Object.keys(R8D2310).find((k) => r8d2310Level(k) >= 5)!
    expect(isR8D2310(hit)).toBe(true)
    expect(isR8D2310('nope')).toBe(false)
  })

  it('r8d2310Line 含文字', () => {
    const key = Object.keys(R8D2310)[0]
    expect(r8d2310Line(key)).toContain(r8d2310Of(key)!.text)
  })
})
