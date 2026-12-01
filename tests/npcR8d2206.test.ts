import { describe, it, expect } from 'vitest'
import { R8D2206, r8d2206Of, r8d2206Line, r8d2206Level, isR8D2206, r8d2206Ids } from '../shared/social/npcR8d2206'

describe('NPC 果敢态', () => {
  it('每人都有果敢态记录', () => {
    for (const key of Object.keys(R8D2206)) {
      const v = r8d2206Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2206Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2206)[0]
    const v = r8d2206Of(key)!
    v.text = '污染'
    expect(r8d2206Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2206Of(bad)).toBeNull()
      expect(r8d2206Line(bad)).toBe('')
      expect(r8d2206Level(bad)).toBe(0)
      expect(isR8D2206(bad)).toBe(false)
    }
  })

  it('r8d2206Ids 与表键一致', () => {
    expect(r8d2206Ids()).toEqual(Object.keys(R8D2206))
  })

  it('r8d2206Level / isR8D2206 一致', () => {
    for (const key of Object.keys(R8D2206)) expect(r8d2206Level(key)).toBe(r8d2206Of(key)!.level)
    const hit = Object.keys(R8D2206).find((k) => r8d2206Level(k) >= 1)!
    expect(isR8D2206(hit)).toBe(true)
    expect(isR8D2206('nope')).toBe(false)
  })

  it('r8d2206Line 含文字', () => {
    const key = Object.keys(R8D2206)[0]
    expect(r8d2206Line(key)).toContain(r8d2206Of(key)!.text)
  })
})
