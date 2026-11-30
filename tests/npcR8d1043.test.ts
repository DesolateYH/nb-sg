import { describe, it, expect } from 'vitest'
import { R8D1043, r8d1043Of, r8d1043Line, r8d1043Level, isR8D1043, r8d1043Ids } from '../shared/social/npcR8d1043'

describe('NPC 谨慎志', () => {
  it('每人都有谨慎志记录', () => {
    for (const key of Object.keys(R8D1043)) {
      const v = r8d1043Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1043Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1043)[0]
    const v = r8d1043Of(key)!
    v.text = '污染'
    expect(r8d1043Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1043Of(bad)).toBeNull()
      expect(r8d1043Line(bad)).toBe('')
      expect(r8d1043Level(bad)).toBe(0)
      expect(isR8D1043(bad)).toBe(false)
    }
  })

  it('r8d1043Ids 与表键一致', () => {
    expect(r8d1043Ids()).toEqual(Object.keys(R8D1043))
  })

  it('r8d1043Level / isR8D1043 一致', () => {
    for (const key of Object.keys(R8D1043)) expect(r8d1043Level(key)).toBe(r8d1043Of(key)!.level)
    const hit = Object.keys(R8D1043).find((k) => r8d1043Level(k) >= 3)!
    expect(isR8D1043(hit)).toBe(true)
    expect(isR8D1043('nope')).toBe(false)
  })

  it('r8d1043Line 含文字', () => {
    const key = Object.keys(R8D1043)[0]
    expect(r8d1043Line(key)).toContain(r8d1043Of(key)!.text)
  })
})
