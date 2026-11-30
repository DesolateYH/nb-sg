import { describe, it, expect } from 'vitest'
import { R8D1138, r8d1138Of, r8d1138Line, r8d1138Level, isR8D1138, r8d1138Ids } from '../shared/social/npcR8d1138'

describe('NPC 和善情', () => {
  it('每人都有和善情记录', () => {
    for (const key of Object.keys(R8D1138)) {
      const v = r8d1138Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1138Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1138)[0]
    const v = r8d1138Of(key)!
    v.text = '污染'
    expect(r8d1138Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1138Of(bad)).toBeNull()
      expect(r8d1138Line(bad)).toBe('')
      expect(r8d1138Level(bad)).toBe(0)
      expect(isR8D1138(bad)).toBe(false)
    }
  })

  it('r8d1138Ids 与表键一致', () => {
    expect(r8d1138Ids()).toEqual(Object.keys(R8D1138))
  })

  it('r8d1138Level / isR8D1138 一致', () => {
    for (const key of Object.keys(R8D1138)) expect(r8d1138Level(key)).toBe(r8d1138Of(key)!.level)
    const hit = Object.keys(R8D1138).find((k) => r8d1138Level(k) >= 3)!
    expect(isR8D1138(hit)).toBe(true)
    expect(isR8D1138('nope')).toBe(false)
  })

  it('r8d1138Line 含文字', () => {
    const key = Object.keys(R8D1138)[0]
    expect(r8d1138Line(key)).toContain(r8d1138Of(key)!.text)
  })
})
