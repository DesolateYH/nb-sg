import { describe, it, expect } from 'vitest'
import { R8D1178, r8d1178Of, r8d1178Line, r8d1178Level, isR8D1178, r8d1178Ids } from '../shared/social/npcR8d1178'

describe('NPC 真诚情', () => {
  it('每人都有真诚情记录', () => {
    for (const key of Object.keys(R8D1178)) {
      const v = r8d1178Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1178Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1178)[0]
    const v = r8d1178Of(key)!
    v.text = '污染'
    expect(r8d1178Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1178Of(bad)).toBeNull()
      expect(r8d1178Line(bad)).toBe('')
      expect(r8d1178Level(bad)).toBe(0)
      expect(isR8D1178(bad)).toBe(false)
    }
  })

  it('r8d1178Ids 与表键一致', () => {
    expect(r8d1178Ids()).toEqual(Object.keys(R8D1178))
  })

  it('r8d1178Level / isR8D1178 一致', () => {
    for (const key of Object.keys(R8D1178)) expect(r8d1178Level(key)).toBe(r8d1178Of(key)!.level)
    const hit = Object.keys(R8D1178).find((k) => r8d1178Level(k) >= 3)!
    expect(isR8D1178(hit)).toBe(true)
    expect(isR8D1178('nope')).toBe(false)
  })

  it('r8d1178Line 含文字', () => {
    const key = Object.keys(R8D1178)[0]
    expect(r8d1178Line(key)).toContain(r8d1178Of(key)!.text)
  })
})
