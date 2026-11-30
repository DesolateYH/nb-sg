import { describe, it, expect } from 'vitest'
import { R8D1781, r8d1781Of, r8d1781Line, r8d1781Level, isR8D1781, r8d1781Ids } from '../shared/social/npcR8d1781'

describe('NPC 体贴品', () => {
  it('每人都有体贴品记录', () => {
    for (const key of Object.keys(R8D1781)) {
      const v = r8d1781Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1781Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1781)[0]
    const v = r8d1781Of(key)!
    v.text = '污染'
    expect(r8d1781Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1781Of(bad)).toBeNull()
      expect(r8d1781Line(bad)).toBe('')
      expect(r8d1781Level(bad)).toBe(0)
      expect(isR8D1781(bad)).toBe(false)
    }
  })

  it('r8d1781Ids 与表键一致', () => {
    expect(r8d1781Ids()).toEqual(Object.keys(R8D1781))
  })

  it('r8d1781Level / isR8D1781 一致', () => {
    for (const key of Object.keys(R8D1781)) expect(r8d1781Level(key)).toBe(r8d1781Of(key)!.level)
    const hit = Object.keys(R8D1781).find((k) => r8d1781Level(k) >= 1)!
    expect(isR8D1781(hit)).toBe(true)
    expect(isR8D1781('nope')).toBe(false)
  })

  it('r8d1781Line 含文字', () => {
    const key = Object.keys(R8D1781)[0]
    expect(r8d1781Line(key)).toContain(r8d1781Of(key)!.text)
  })
})
