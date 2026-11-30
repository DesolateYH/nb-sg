import { describe, it, expect } from 'vitest'
import { R8D1090, r8d1090Of, r8d1090Line, r8d1090Level, isR8D1090, r8d1090Ids } from '../shared/social/npcR8d1090'

describe('NPC 守时志', () => {
  it('每人都有守时志记录', () => {
    for (const key of Object.keys(R8D1090)) {
      const v = r8d1090Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1090Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1090)[0]
    const v = r8d1090Of(key)!
    v.text = '污染'
    expect(r8d1090Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1090Of(bad)).toBeNull()
      expect(r8d1090Line(bad)).toBe('')
      expect(r8d1090Level(bad)).toBe(0)
      expect(isR8D1090(bad)).toBe(false)
    }
  })

  it('r8d1090Ids 与表键一致', () => {
    expect(r8d1090Ids()).toEqual(Object.keys(R8D1090))
  })

  it('r8d1090Level / isR8D1090 一致', () => {
    for (const key of Object.keys(R8D1090)) expect(r8d1090Level(key)).toBe(r8d1090Of(key)!.level)
    const hit = Object.keys(R8D1090).find((k) => r8d1090Level(k) >= 5)!
    expect(isR8D1090(hit)).toBe(true)
    expect(isR8D1090('nope')).toBe(false)
  })

  it('r8d1090Line 含文字', () => {
    const key = Object.keys(R8D1090)[0]
    expect(r8d1090Line(key)).toContain(r8d1090Of(key)!.text)
  })
})
