import { describe, it, expect } from 'vitest'
import { R8D1207, r8d1207Of, r8d1207Line, r8d1207Level, isR8D1207, r8d1207Ids } from '../shared/social/npcR8d1207'

describe('NPC 坚毅意', () => {
  it('每人都有坚毅意记录', () => {
    for (const key of Object.keys(R8D1207)) {
      const v = r8d1207Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1207Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1207)[0]
    const v = r8d1207Of(key)!
    v.text = '污染'
    expect(r8d1207Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1207Of(bad)).toBeNull()
      expect(r8d1207Line(bad)).toBe('')
      expect(r8d1207Level(bad)).toBe(0)
      expect(isR8D1207(bad)).toBe(false)
    }
  })

  it('r8d1207Ids 与表键一致', () => {
    expect(r8d1207Ids()).toEqual(Object.keys(R8D1207))
  })

  it('r8d1207Level / isR8D1207 一致', () => {
    for (const key of Object.keys(R8D1207)) expect(r8d1207Level(key)).toBe(r8d1207Of(key)!.level)
    const hit = Object.keys(R8D1207).find((k) => r8d1207Level(k) >= 2)!
    expect(isR8D1207(hit)).toBe(true)
    expect(isR8D1207('nope')).toBe(false)
  })

  it('r8d1207Line 含文字', () => {
    const key = Object.keys(R8D1207)[0]
    expect(r8d1207Line(key)).toContain(r8d1207Of(key)!.text)
  })
})
