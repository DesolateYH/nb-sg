import { describe, it, expect } from 'vitest'
import { R8D0222, r8d0222Of, r8d0222Line, r8d0222Level, isR8D0222, r8d0222Ids } from '../shared/social/npcR8d0222'

describe('NPC 严谨性', () => {
  it('每人都有严谨性记录', () => {
    for (const key of Object.keys(R8D0222)) {
      const v = r8d0222Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0222Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0222)[0]
    const v = r8d0222Of(key)!
    v.text = '污染'
    expect(r8d0222Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0222Of(bad)).toBeNull()
      expect(r8d0222Line(bad)).toBe('')
      expect(r8d0222Level(bad)).toBe(0)
      expect(isR8D0222(bad)).toBe(false)
    }
  })

  it('r8d0222Ids 与表键一致', () => {
    expect(r8d0222Ids()).toEqual(Object.keys(R8D0222))
  })

  it('r8d0222Level / isR8D0222 一致', () => {
    for (const key of Object.keys(R8D0222)) expect(r8d0222Level(key)).toBe(r8d0222Of(key)!.level)
    const hit = Object.keys(R8D0222).find((k) => r8d0222Level(k) >= 2)!
    expect(isR8D0222(hit)).toBe(true)
    expect(isR8D0222('nope')).toBe(false)
  })

  it('r8d0222Line 含文字', () => {
    const key = Object.keys(R8D0222)[0]
    expect(r8d0222Line(key)).toContain(r8d0222Of(key)!.text)
  })
})
