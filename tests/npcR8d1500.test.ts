import { describe, it, expect } from 'vitest'
import { R8D1500, r8d1500Of, r8d1500Line, r8d1500Level, isR8D1500, r8d1500Ids } from '../shared/social/npcR8d1500'

describe('NPC 灵巧思', () => {
  it('每人都有灵巧思记录', () => {
    for (const key of Object.keys(R8D1500)) {
      const v = r8d1500Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1500Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1500)[0]
    const v = r8d1500Of(key)!
    v.text = '污染'
    expect(r8d1500Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1500Of(bad)).toBeNull()
      expect(r8d1500Line(bad)).toBe('')
      expect(r8d1500Level(bad)).toBe(0)
      expect(isR8D1500(bad)).toBe(false)
    }
  })

  it('r8d1500Ids 与表键一致', () => {
    expect(r8d1500Ids()).toEqual(Object.keys(R8D1500))
  })

  it('r8d1500Level / isR8D1500 一致', () => {
    for (const key of Object.keys(R8D1500)) expect(r8d1500Level(key)).toBe(r8d1500Of(key)!.level)
    const hit = Object.keys(R8D1500).find((k) => r8d1500Level(k) >= 5)!
    expect(isR8D1500(hit)).toBe(true)
    expect(isR8D1500('nope')).toBe(false)
  })

  it('r8d1500Line 含文字', () => {
    const key = Object.keys(R8D1500)[0]
    expect(r8d1500Line(key)).toContain(r8d1500Of(key)!.text)
  })
})
