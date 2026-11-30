import { describe, it, expect } from 'vitest'
import { R8D1515, r8d1515Of, r8d1515Line, r8d1515Level, isR8D1515, r8d1515Ids } from '../shared/social/npcR8d1515'

describe('NPC 刚强见', () => {
  it('每人都有刚强见记录', () => {
    for (const key of Object.keys(R8D1515)) {
      const v = r8d1515Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1515Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1515)[0]
    const v = r8d1515Of(key)!
    v.text = '污染'
    expect(r8d1515Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1515Of(bad)).toBeNull()
      expect(r8d1515Line(bad)).toBe('')
      expect(r8d1515Level(bad)).toBe(0)
      expect(isR8D1515(bad)).toBe(false)
    }
  })

  it('r8d1515Ids 与表键一致', () => {
    expect(r8d1515Ids()).toEqual(Object.keys(R8D1515))
  })

  it('r8d1515Level / isR8D1515 一致', () => {
    for (const key of Object.keys(R8D1515)) expect(r8d1515Level(key)).toBe(r8d1515Of(key)!.level)
    const hit = Object.keys(R8D1515).find((k) => r8d1515Level(k) >= 5)!
    expect(isR8D1515(hit)).toBe(true)
    expect(isR8D1515('nope')).toBe(false)
  })

  it('r8d1515Line 含文字', () => {
    const key = Object.keys(R8D1515)[0]
    expect(r8d1515Line(key)).toContain(r8d1515Of(key)!.text)
  })
})
