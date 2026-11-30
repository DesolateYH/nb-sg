import { describe, it, expect } from 'vitest'
import { R8D1726, r8d1726Of, r8d1726Line, r8d1726Level, isR8D1726, r8d1726Ids } from '../shared/social/npcR8d1726'

describe('NPC 踏实品', () => {
  it('每人都有踏实品记录', () => {
    for (const key of Object.keys(R8D1726)) {
      const v = r8d1726Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1726Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1726)[0]
    const v = r8d1726Of(key)!
    v.text = '污染'
    expect(r8d1726Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1726Of(bad)).toBeNull()
      expect(r8d1726Line(bad)).toBe('')
      expect(r8d1726Level(bad)).toBe(0)
      expect(isR8D1726(bad)).toBe(false)
    }
  })

  it('r8d1726Ids 与表键一致', () => {
    expect(r8d1726Ids()).toEqual(Object.keys(R8D1726))
  })

  it('r8d1726Level / isR8D1726 一致', () => {
    for (const key of Object.keys(R8D1726)) expect(r8d1726Level(key)).toBe(r8d1726Of(key)!.level)
    const hit = Object.keys(R8D1726).find((k) => r8d1726Level(k) >= 1)!
    expect(isR8D1726(hit)).toBe(true)
    expect(isR8D1726('nope')).toBe(false)
  })

  it('r8d1726Line 含文字', () => {
    const key = Object.keys(R8D1726)[0]
    expect(r8d1726Line(key)).toContain(r8d1726Of(key)!.text)
  })
})
