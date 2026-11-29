import { describe, it, expect } from 'vitest'
import { R8D0750, r8d0750Of, r8d0750Line, r8d0750Level, isR8D0750, r8d0750Ids } from '../shared/social/npcR8d0750'

describe('NPC 世故骨', () => {
  it('每人都有世故骨记录', () => {
    for (const key of Object.keys(R8D0750)) {
      const v = r8d0750Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0750Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0750)[0]
    const v = r8d0750Of(key)!
    v.text = '污染'
    expect(r8d0750Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0750Of(bad)).toBeNull()
      expect(r8d0750Line(bad)).toBe('')
      expect(r8d0750Level(bad)).toBe(0)
      expect(isR8D0750(bad)).toBe(false)
    }
  })

  it('r8d0750Ids 与表键一致', () => {
    expect(r8d0750Ids()).toEqual(Object.keys(R8D0750))
  })

  it('r8d0750Level / isR8D0750 一致', () => {
    for (const key of Object.keys(R8D0750)) expect(r8d0750Level(key)).toBe(r8d0750Of(key)!.level)
    const hit = Object.keys(R8D0750).find((k) => r8d0750Level(k) >= 5)!
    expect(isR8D0750(hit)).toBe(true)
    expect(isR8D0750('nope')).toBe(false)
  })

  it('r8d0750Line 含文字', () => {
    const key = Object.keys(R8D0750)[0]
    expect(r8d0750Line(key)).toContain(r8d0750Of(key)!.text)
  })
})
