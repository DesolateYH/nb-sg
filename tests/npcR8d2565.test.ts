import { describe, it, expect } from 'vitest'
import { R8D2565, r8d2565Of, r8d2565Line, r8d2565Level, isR8D2565, r8d2565Ids } from '../shared/social/npcR8d2565'

describe('NPC 自信锐', () => {
  it('每人都有自信锐记录', () => {
    for (const key of Object.keys(R8D2565)) {
      const v = r8d2565Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2565Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2565)[0]
    const v = r8d2565Of(key)!
    v.text = '污染'
    expect(r8d2565Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2565Of(bad)).toBeNull()
      expect(r8d2565Line(bad)).toBe('')
      expect(r8d2565Level(bad)).toBe(0)
      expect(isR8D2565(bad)).toBe(false)
    }
  })

  it('r8d2565Ids 与表键一致', () => {
    expect(r8d2565Ids()).toEqual(Object.keys(R8D2565))
  })

  it('r8d2565Level / isR8D2565 一致', () => {
    for (const key of Object.keys(R8D2565)) expect(r8d2565Level(key)).toBe(r8d2565Of(key)!.level)
    const hit = Object.keys(R8D2565).find((k) => r8d2565Level(k) >= 5)!
    expect(isR8D2565(hit)).toBe(true)
    expect(isR8D2565('nope')).toBe(false)
  })

  it('r8d2565Line 含文字', () => {
    const key = Object.keys(R8D2565)[0]
    expect(r8d2565Line(key)).toContain(r8d2565Of(key)!.text)
  })
})
