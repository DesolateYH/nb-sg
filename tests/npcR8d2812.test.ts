import { describe, it, expect } from 'vitest'
import { R8D2812, r8d2812Of, r8d2812Line, r8d2812Level, isR8D2812, r8d2812Ids } from '../shared/social/npcR8d2812'

describe('NPC 镇定肃', () => {
  it('每人都有镇定肃记录', () => {
    for (const key of Object.keys(R8D2812)) {
      const v = r8d2812Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2812Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2812)[0]
    const v = r8d2812Of(key)!
    v.text = '污染'
    expect(r8d2812Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2812Of(bad)).toBeNull()
      expect(r8d2812Line(bad)).toBe('')
      expect(r8d2812Level(bad)).toBe(0)
      expect(isR8D2812(bad)).toBe(false)
    }
  })

  it('r8d2812Ids 与表键一致', () => {
    expect(r8d2812Ids()).toEqual(Object.keys(R8D2812))
  })

  it('r8d2812Level / isR8D2812 一致', () => {
    for (const key of Object.keys(R8D2812)) expect(r8d2812Level(key)).toBe(r8d2812Of(key)!.level)
    const hit = Object.keys(R8D2812).find((k) => r8d2812Level(k) >= 2)!
    expect(isR8D2812(hit)).toBe(true)
    expect(isR8D2812('nope')).toBe(false)
  })

  it('r8d2812Line 含文字', () => {
    const key = Object.keys(R8D2812)[0]
    expect(r8d2812Line(key)).toContain(r8d2812Of(key)!.text)
  })
})
