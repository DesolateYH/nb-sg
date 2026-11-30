import { describe, it, expect } from 'vitest'
import { R8D1706, r8d1706Of, r8d1706Line, r8d1706Level, isR8D1706, r8d1706Ids } from '../shared/social/npcR8d1706'

describe('NPC 果敢品', () => {
  it('每人都有果敢品记录', () => {
    for (const key of Object.keys(R8D1706)) {
      const v = r8d1706Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1706Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1706)[0]
    const v = r8d1706Of(key)!
    v.text = '污染'
    expect(r8d1706Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1706Of(bad)).toBeNull()
      expect(r8d1706Line(bad)).toBe('')
      expect(r8d1706Level(bad)).toBe(0)
      expect(isR8D1706(bad)).toBe(false)
    }
  })

  it('r8d1706Ids 与表键一致', () => {
    expect(r8d1706Ids()).toEqual(Object.keys(R8D1706))
  })

  it('r8d1706Level / isR8D1706 一致', () => {
    for (const key of Object.keys(R8D1706)) expect(r8d1706Level(key)).toBe(r8d1706Of(key)!.level)
    const hit = Object.keys(R8D1706).find((k) => r8d1706Level(k) >= 1)!
    expect(isR8D1706(hit)).toBe(true)
    expect(isR8D1706('nope')).toBe(false)
  })

  it('r8d1706Line 含文字', () => {
    const key = Object.keys(R8D1706)[0]
    expect(r8d1706Line(key)).toContain(r8d1706Of(key)!.text)
  })
})
