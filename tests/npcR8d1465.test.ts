import { describe, it, expect } from 'vitest'
import { R8D1465, r8d1465Of, r8d1465Line, r8d1465Level, isR8D1465, r8d1465Ids } from '../shared/social/npcR8d1465'

describe('NPC 自信思', () => {
  it('每人都有自信思记录', () => {
    for (const key of Object.keys(R8D1465)) {
      const v = r8d1465Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1465Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1465)[0]
    const v = r8d1465Of(key)!
    v.text = '污染'
    expect(r8d1465Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1465Of(bad)).toBeNull()
      expect(r8d1465Line(bad)).toBe('')
      expect(r8d1465Level(bad)).toBe(0)
      expect(isR8D1465(bad)).toBe(false)
    }
  })

  it('r8d1465Ids 与表键一致', () => {
    expect(r8d1465Ids()).toEqual(Object.keys(R8D1465))
  })

  it('r8d1465Level / isR8D1465 一致', () => {
    for (const key of Object.keys(R8D1465)) expect(r8d1465Level(key)).toBe(r8d1465Of(key)!.level)
    const hit = Object.keys(R8D1465).find((k) => r8d1465Level(k) >= 5)!
    expect(isR8D1465(hit)).toBe(true)
    expect(isR8D1465('nope')).toBe(false)
  })

  it('r8d1465Line 含文字', () => {
    const key = Object.keys(R8D1465)[0]
    expect(r8d1465Line(key)).toContain(r8d1465Of(key)!.text)
  })
})
