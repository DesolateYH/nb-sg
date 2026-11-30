import { describe, it, expect } from 'vitest'
import { R8D1246, r8d1246Of, r8d1246Line, r8d1246Level, isR8D1246, r8d1246Ids } from '../shared/social/npcR8d1246'

describe('NPC 机警意', () => {
  it('每人都有机警意记录', () => {
    for (const key of Object.keys(R8D1246)) {
      const v = r8d1246Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1246Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1246)[0]
    const v = r8d1246Of(key)!
    v.text = '污染'
    expect(r8d1246Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1246Of(bad)).toBeNull()
      expect(r8d1246Line(bad)).toBe('')
      expect(r8d1246Level(bad)).toBe(0)
      expect(isR8D1246(bad)).toBe(false)
    }
  })

  it('r8d1246Ids 与表键一致', () => {
    expect(r8d1246Ids()).toEqual(Object.keys(R8D1246))
  })

  it('r8d1246Level / isR8D1246 一致', () => {
    for (const key of Object.keys(R8D1246)) expect(r8d1246Level(key)).toBe(r8d1246Of(key)!.level)
    const hit = Object.keys(R8D1246).find((k) => r8d1246Level(k) >= 1)!
    expect(isR8D1246(hit)).toBe(true)
    expect(isR8D1246('nope')).toBe(false)
  })

  it('r8d1246Line 含文字', () => {
    const key = Object.keys(R8D1246)[0]
    expect(r8d1246Line(key)).toContain(r8d1246Of(key)!.text)
  })
})
