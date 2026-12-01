import { describe, it, expect } from 'vitest'
import { R8D2706, r8d2706Of, r8d2706Line, r8d2706Level, isR8D2706, r8d2706Ids } from '../shared/social/npcR8d2706'

describe('NPC 果敢朗', () => {
  it('每人都有果敢朗记录', () => {
    for (const key of Object.keys(R8D2706)) {
      const v = r8d2706Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2706Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2706)[0]
    const v = r8d2706Of(key)!
    v.text = '污染'
    expect(r8d2706Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2706Of(bad)).toBeNull()
      expect(r8d2706Line(bad)).toBe('')
      expect(r8d2706Level(bad)).toBe(0)
      expect(isR8D2706(bad)).toBe(false)
    }
  })

  it('r8d2706Ids 与表键一致', () => {
    expect(r8d2706Ids()).toEqual(Object.keys(R8D2706))
  })

  it('r8d2706Level / isR8D2706 一致', () => {
    for (const key of Object.keys(R8D2706)) expect(r8d2706Level(key)).toBe(r8d2706Of(key)!.level)
    const hit = Object.keys(R8D2706).find((k) => r8d2706Level(k) >= 1)!
    expect(isR8D2706(hit)).toBe(true)
    expect(isR8D2706('nope')).toBe(false)
  })

  it('r8d2706Line 含文字', () => {
    const key = Object.keys(R8D2706)[0]
    expect(r8d2706Line(key)).toContain(r8d2706Of(key)!.text)
  })
})
