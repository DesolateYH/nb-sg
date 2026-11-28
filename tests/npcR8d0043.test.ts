import { describe, it, expect } from 'vitest'
import { R8D0043, r8d0043Of, r8d0043Line, r8d0043Level, isR8D0043, r8d0043Ids } from '../shared/social/npcR8d0043'

describe('NPC 谨慎度', () => {
  it('每人都有谨慎度记录', () => {
    for (const key of Object.keys(R8D0043)) {
      const v = r8d0043Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0043Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0043)[0]
    const v = r8d0043Of(key)!
    v.text = '污染'
    expect(r8d0043Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0043Of(bad)).toBeNull()
      expect(r8d0043Line(bad)).toBe('')
      expect(r8d0043Level(bad)).toBe(0)
      expect(isR8D0043(bad)).toBe(false)
    }
  })

  it('r8d0043Ids 与表键一致', () => {
    expect(r8d0043Ids()).toEqual(Object.keys(R8D0043))
  })

  it('r8d0043Level / isR8D0043 一致', () => {
    for (const key of Object.keys(R8D0043)) expect(r8d0043Level(key)).toBe(r8d0043Of(key)!.level)
    const hit = Object.keys(R8D0043).find((k) => r8d0043Level(k) >= 3)!
    expect(isR8D0043(hit)).toBe(true)
    expect(isR8D0043('nope')).toBe(false)
  })

  it('r8d0043Line 含文字', () => {
    const key = Object.keys(R8D0043)[0]
    expect(r8d0043Line(key)).toContain(r8d0043Of(key)!.text)
  })
})
