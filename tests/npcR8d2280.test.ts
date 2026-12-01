import { describe, it, expect } from 'vitest'
import { R8D2280, r8d2280Of, r8d2280Line, r8d2280Level, isR8D2280, r8d2280Ids } from '../shared/social/npcR8d2280'

describe('NPC 温柔态', () => {
  it('每人都有温柔态记录', () => {
    for (const key of Object.keys(R8D2280)) {
      const v = r8d2280Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2280Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2280)[0]
    const v = r8d2280Of(key)!
    v.text = '污染'
    expect(r8d2280Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2280Of(bad)).toBeNull()
      expect(r8d2280Line(bad)).toBe('')
      expect(r8d2280Level(bad)).toBe(0)
      expect(isR8D2280(bad)).toBe(false)
    }
  })

  it('r8d2280Ids 与表键一致', () => {
    expect(r8d2280Ids()).toEqual(Object.keys(R8D2280))
  })

  it('r8d2280Level / isR8D2280 一致', () => {
    for (const key of Object.keys(R8D2280)) expect(r8d2280Level(key)).toBe(r8d2280Of(key)!.level)
    const hit = Object.keys(R8D2280).find((k) => r8d2280Level(k) >= 5)!
    expect(isR8D2280(hit)).toBe(true)
    expect(isR8D2280('nope')).toBe(false)
  })

  it('r8d2280Line 含文字', () => {
    const key = Object.keys(R8D2280)[0]
    expect(r8d2280Line(key)).toContain(r8d2280Of(key)!.text)
  })
})
