import { describe, it, expect } from 'vitest'
import { R8D0236, r8d0236Of, r8d0236Line, r8d0236Level, isR8D0236, r8d0236Ids } from '../shared/social/npcR8d0236'

describe('NPC 大度性', () => {
  it('每人都有大度性记录', () => {
    for (const key of Object.keys(R8D0236)) {
      const v = r8d0236Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0236Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0236)[0]
    const v = r8d0236Of(key)!
    v.text = '污染'
    expect(r8d0236Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0236Of(bad)).toBeNull()
      expect(r8d0236Line(bad)).toBe('')
      expect(r8d0236Level(bad)).toBe(0)
      expect(isR8D0236(bad)).toBe(false)
    }
  })

  it('r8d0236Ids 与表键一致', () => {
    expect(r8d0236Ids()).toEqual(Object.keys(R8D0236))
  })

  it('r8d0236Level / isR8D0236 一致', () => {
    for (const key of Object.keys(R8D0236)) expect(r8d0236Level(key)).toBe(r8d0236Of(key)!.level)
    const hit = Object.keys(R8D0236).find((k) => r8d0236Level(k) >= 1)!
    expect(isR8D0236(hit)).toBe(true)
    expect(isR8D0236('nope')).toBe(false)
  })

  it('r8d0236Line 含文字', () => {
    const key = Object.keys(R8D0236)[0]
    expect(r8d0236Line(key)).toContain(r8d0236Of(key)!.text)
  })
})
