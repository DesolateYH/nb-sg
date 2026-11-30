import { describe, it, expect } from 'vitest'
import { R8D2043, r8d2043Of, r8d2043Line, r8d2043Level, isR8D2043, r8d2043Ids } from '../shared/social/npcR8d2043'

describe('NPC 谨慎风', () => {
  it('每人都有谨慎风记录', () => {
    for (const key of Object.keys(R8D2043)) {
      const v = r8d2043Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2043Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2043)[0]
    const v = r8d2043Of(key)!
    v.text = '污染'
    expect(r8d2043Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2043Of(bad)).toBeNull()
      expect(r8d2043Line(bad)).toBe('')
      expect(r8d2043Level(bad)).toBe(0)
      expect(isR8D2043(bad)).toBe(false)
    }
  })

  it('r8d2043Ids 与表键一致', () => {
    expect(r8d2043Ids()).toEqual(Object.keys(R8D2043))
  })

  it('r8d2043Level / isR8D2043 一致', () => {
    for (const key of Object.keys(R8D2043)) expect(r8d2043Level(key)).toBe(r8d2043Of(key)!.level)
    const hit = Object.keys(R8D2043).find((k) => r8d2043Level(k) >= 3)!
    expect(isR8D2043(hit)).toBe(true)
    expect(isR8D2043('nope')).toBe(false)
  })

  it('r8d2043Line 含文字', () => {
    const key = Object.keys(R8D2043)[0]
    expect(r8d2043Line(key)).toContain(r8d2043Of(key)!.text)
  })
})
