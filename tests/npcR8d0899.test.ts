import { describe, it, expect } from 'vitest'
import { R8D0899, r8d0899Of, r8d0899Line, r8d0899Level, isR8D0899, r8d0899Ids } from '../shared/social/npcR8d0899'

describe('NPC 机智胆', () => {
  it('每人都有机智胆记录', () => {
    for (const key of Object.keys(R8D0899)) {
      const v = r8d0899Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0899Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0899)[0]
    const v = r8d0899Of(key)!
    v.text = '污染'
    expect(r8d0899Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0899Of(bad)).toBeNull()
      expect(r8d0899Line(bad)).toBe('')
      expect(r8d0899Level(bad)).toBe(0)
      expect(isR8D0899(bad)).toBe(false)
    }
  })

  it('r8d0899Ids 与表键一致', () => {
    expect(r8d0899Ids()).toEqual(Object.keys(R8D0899))
  })

  it('r8d0899Level / isR8D0899 一致', () => {
    for (const key of Object.keys(R8D0899)) expect(r8d0899Level(key)).toBe(r8d0899Of(key)!.level)
    const hit = Object.keys(R8D0899).find((k) => r8d0899Level(k) >= 4)!
    expect(isR8D0899(hit)).toBe(true)
    expect(isR8D0899('nope')).toBe(false)
  })

  it('r8d0899Line 含文字', () => {
    const key = Object.keys(R8D0899)[0]
    expect(r8d0899Line(key)).toContain(r8d0899Of(key)!.text)
  })
})
