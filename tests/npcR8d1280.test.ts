import { describe, it, expect } from 'vitest'
import { R8D1280, r8d1280Of, r8d1280Line, r8d1280Level, isR8D1280, r8d1280Ids } from '../shared/social/npcR8d1280'

describe('NPC 温柔意', () => {
  it('每人都有温柔意记录', () => {
    for (const key of Object.keys(R8D1280)) {
      const v = r8d1280Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1280Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1280)[0]
    const v = r8d1280Of(key)!
    v.text = '污染'
    expect(r8d1280Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1280Of(bad)).toBeNull()
      expect(r8d1280Line(bad)).toBe('')
      expect(r8d1280Level(bad)).toBe(0)
      expect(isR8D1280(bad)).toBe(false)
    }
  })

  it('r8d1280Ids 与表键一致', () => {
    expect(r8d1280Ids()).toEqual(Object.keys(R8D1280))
  })

  it('r8d1280Level / isR8D1280 一致', () => {
    for (const key of Object.keys(R8D1280)) expect(r8d1280Level(key)).toBe(r8d1280Of(key)!.level)
    const hit = Object.keys(R8D1280).find((k) => r8d1280Level(k) >= 5)!
    expect(isR8D1280(hit)).toBe(true)
    expect(isR8D1280('nope')).toBe(false)
  })

  it('r8d1280Line 含文字', () => {
    const key = Object.keys(R8D1280)[0]
    expect(r8d1280Line(key)).toContain(r8d1280Of(key)!.text)
  })
})
