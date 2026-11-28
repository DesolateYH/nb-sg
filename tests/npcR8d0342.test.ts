import { describe, it, expect } from 'vitest'
import { R8D0342, r8d0342Of, r8d0342Line, r8d0342Level, isR8D0342, r8d0342Ids } from '../shared/social/npcR8d0342'

describe('NPC 虚心心', () => {
  it('每人都有虚心心记录', () => {
    for (const key of Object.keys(R8D0342)) {
      const v = r8d0342Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0342Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0342)[0]
    const v = r8d0342Of(key)!
    v.text = '污染'
    expect(r8d0342Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0342Of(bad)).toBeNull()
      expect(r8d0342Line(bad)).toBe('')
      expect(r8d0342Level(bad)).toBe(0)
      expect(isR8D0342(bad)).toBe(false)
    }
  })

  it('r8d0342Ids 与表键一致', () => {
    expect(r8d0342Ids()).toEqual(Object.keys(R8D0342))
  })

  it('r8d0342Level / isR8D0342 一致', () => {
    for (const key of Object.keys(R8D0342)) expect(r8d0342Level(key)).toBe(r8d0342Of(key)!.level)
    const hit = Object.keys(R8D0342).find((k) => r8d0342Level(k) >= 2)!
    expect(isR8D0342(hit)).toBe(true)
    expect(isR8D0342('nope')).toBe(false)
  })

  it('r8d0342Line 含文字', () => {
    const key = Object.keys(R8D0342)[0]
    expect(r8d0342Line(key)).toContain(r8d0342Of(key)!.text)
  })
})
