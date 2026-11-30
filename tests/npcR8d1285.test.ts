import { describe, it, expect } from 'vitest'
import { R8D1285, r8d1285Of, r8d1285Line, r8d1285Level, isR8D1285, r8d1285Ids } from '../shared/social/npcR8d1285'

describe('NPC 节俭意', () => {
  it('每人都有节俭意记录', () => {
    for (const key of Object.keys(R8D1285)) {
      const v = r8d1285Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1285Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1285)[0]
    const v = r8d1285Of(key)!
    v.text = '污染'
    expect(r8d1285Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1285Of(bad)).toBeNull()
      expect(r8d1285Line(bad)).toBe('')
      expect(r8d1285Level(bad)).toBe(0)
      expect(isR8D1285(bad)).toBe(false)
    }
  })

  it('r8d1285Ids 与表键一致', () => {
    expect(r8d1285Ids()).toEqual(Object.keys(R8D1285))
  })

  it('r8d1285Level / isR8D1285 一致', () => {
    for (const key of Object.keys(R8D1285)) expect(r8d1285Level(key)).toBe(r8d1285Of(key)!.level)
    const hit = Object.keys(R8D1285).find((k) => r8d1285Level(k) >= 5)!
    expect(isR8D1285(hit)).toBe(true)
    expect(isR8D1285('nope')).toBe(false)
  })

  it('r8d1285Line 含文字', () => {
    const key = Object.keys(R8D1285)[0]
    expect(r8d1285Line(key)).toContain(r8d1285Of(key)!.text)
  })
})
