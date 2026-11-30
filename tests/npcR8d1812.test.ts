import { describe, it, expect } from 'vitest'
import { R8D1812, r8d1812Of, r8d1812Line, r8d1812Level, isR8D1812, r8d1812Ids } from '../shared/social/npcR8d1812'

describe('NPC 镇定格', () => {
  it('每人都有镇定格记录', () => {
    for (const key of Object.keys(R8D1812)) {
      const v = r8d1812Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1812Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1812)[0]
    const v = r8d1812Of(key)!
    v.text = '污染'
    expect(r8d1812Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1812Of(bad)).toBeNull()
      expect(r8d1812Line(bad)).toBe('')
      expect(r8d1812Level(bad)).toBe(0)
      expect(isR8D1812(bad)).toBe(false)
    }
  })

  it('r8d1812Ids 与表键一致', () => {
    expect(r8d1812Ids()).toEqual(Object.keys(R8D1812))
  })

  it('r8d1812Level / isR8D1812 一致', () => {
    for (const key of Object.keys(R8D1812)) expect(r8d1812Level(key)).toBe(r8d1812Of(key)!.level)
    const hit = Object.keys(R8D1812).find((k) => r8d1812Level(k) >= 2)!
    expect(isR8D1812(hit)).toBe(true)
    expect(isR8D1812('nope')).toBe(false)
  })

  it('r8d1812Line 含文字', () => {
    const key = Object.keys(R8D1812)[0]
    expect(r8d1812Line(key)).toContain(r8d1812Of(key)!.text)
  })
})
