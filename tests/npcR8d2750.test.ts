import { describe, it, expect } from 'vitest'
import { R8D2750, r8d2750Of, r8d2750Line, r8d2750Level, isR8D2750, r8d2750Ids } from '../shared/social/npcR8d2750'

describe('NPC 世故朗', () => {
  it('每人都有世故朗记录', () => {
    for (const key of Object.keys(R8D2750)) {
      const v = r8d2750Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2750Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2750)[0]
    const v = r8d2750Of(key)!
    v.text = '污染'
    expect(r8d2750Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2750Of(bad)).toBeNull()
      expect(r8d2750Line(bad)).toBe('')
      expect(r8d2750Level(bad)).toBe(0)
      expect(isR8D2750(bad)).toBe(false)
    }
  })

  it('r8d2750Ids 与表键一致', () => {
    expect(r8d2750Ids()).toEqual(Object.keys(R8D2750))
  })

  it('r8d2750Level / isR8D2750 一致', () => {
    for (const key of Object.keys(R8D2750)) expect(r8d2750Level(key)).toBe(r8d2750Of(key)!.level)
    const hit = Object.keys(R8D2750).find((k) => r8d2750Level(k) >= 5)!
    expect(isR8D2750(hit)).toBe(true)
    expect(isR8D2750('nope')).toBe(false)
  })

  it('r8d2750Line 含文字', () => {
    const key = Object.keys(R8D2750)[0]
    expect(r8d2750Line(key)).toContain(r8d2750Of(key)!.text)
  })
})
