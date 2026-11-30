import { describe, it, expect } from 'vitest'
import { R8D1745, r8d1745Of, r8d1745Line, r8d1745Level, isR8D1745, r8d1745Ids } from '../shared/social/npcR8d1745'

describe('NPC 警觉品', () => {
  it('每人都有警觉品记录', () => {
    for (const key of Object.keys(R8D1745)) {
      const v = r8d1745Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1745Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1745)[0]
    const v = r8d1745Of(key)!
    v.text = '污染'
    expect(r8d1745Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1745Of(bad)).toBeNull()
      expect(r8d1745Line(bad)).toBe('')
      expect(r8d1745Level(bad)).toBe(0)
      expect(isR8D1745(bad)).toBe(false)
    }
  })

  it('r8d1745Ids 与表键一致', () => {
    expect(r8d1745Ids()).toEqual(Object.keys(R8D1745))
  })

  it('r8d1745Level / isR8D1745 一致', () => {
    for (const key of Object.keys(R8D1745)) expect(r8d1745Level(key)).toBe(r8d1745Of(key)!.level)
    const hit = Object.keys(R8D1745).find((k) => r8d1745Level(k) >= 5)!
    expect(isR8D1745(hit)).toBe(true)
    expect(isR8D1745('nope')).toBe(false)
  })

  it('r8d1745Line 含文字', () => {
    const key = Object.keys(R8D1745)[0]
    expect(r8d1745Line(key)).toContain(r8d1745Of(key)!.text)
  })
})
