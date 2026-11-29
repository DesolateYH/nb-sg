import { describe, it, expect } from 'vitest'
import { R8D0611, r8d0611Of, r8d0611Line, r8d0611Level, isR8D0611, r8d0611Ids } from '../shared/social/npcR8d0611'

describe('NPC 从容韵', () => {
  it('每人都有从容韵记录', () => {
    for (const key of Object.keys(R8D0611)) {
      const v = r8d0611Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0611Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0611)[0]
    const v = r8d0611Of(key)!
    v.text = '污染'
    expect(r8d0611Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0611Of(bad)).toBeNull()
      expect(r8d0611Line(bad)).toBe('')
      expect(r8d0611Level(bad)).toBe(0)
      expect(isR8D0611(bad)).toBe(false)
    }
  })

  it('r8d0611Ids 与表键一致', () => {
    expect(r8d0611Ids()).toEqual(Object.keys(R8D0611))
  })

  it('r8d0611Level / isR8D0611 一致', () => {
    for (const key of Object.keys(R8D0611)) expect(r8d0611Level(key)).toBe(r8d0611Of(key)!.level)
    const hit = Object.keys(R8D0611).find((k) => r8d0611Level(k) >= 1)!
    expect(isR8D0611(hit)).toBe(true)
    expect(isR8D0611('nope')).toBe(false)
  })

  it('r8d0611Line 含文字', () => {
    const key = Object.keys(R8D0611)[0]
    expect(r8d0611Line(key)).toContain(r8d0611Of(key)!.text)
  })
})
