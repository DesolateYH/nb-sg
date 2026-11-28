import { describe, it, expect } from 'vitest'
import { R8D0198, r8d0198Of, r8d0198Line, r8d0198Level, isR8D0198, r8d0198Ids } from '../shared/social/npcR8d0198'

describe('NPC 毅力感', () => {
  it('每人都有毅力感记录', () => {
    for (const key of Object.keys(R8D0198)) {
      const v = r8d0198Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0198Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0198)[0]
    const v = r8d0198Of(key)!
    v.text = '污染'
    expect(r8d0198Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0198Of(bad)).toBeNull()
      expect(r8d0198Line(bad)).toBe('')
      expect(r8d0198Level(bad)).toBe(0)
      expect(isR8D0198(bad)).toBe(false)
    }
  })

  it('r8d0198Ids 与表键一致', () => {
    expect(r8d0198Ids()).toEqual(Object.keys(R8D0198))
  })

  it('r8d0198Level / isR8D0198 一致', () => {
    for (const key of Object.keys(R8D0198)) expect(r8d0198Level(key)).toBe(r8d0198Of(key)!.level)
    const hit = Object.keys(R8D0198).find((k) => r8d0198Level(k) >= 3)!
    expect(isR8D0198(hit)).toBe(true)
    expect(isR8D0198('nope')).toBe(false)
  })

  it('r8d0198Line 含文字', () => {
    const key = Object.keys(R8D0198)[0]
    expect(r8d0198Line(key)).toContain(r8d0198Of(key)!.text)
  })
})
