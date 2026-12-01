import { describe, it, expect } from 'vitest'
import { R8D2178, r8d2178Of, r8d2178Line, r8d2178Level, isR8D2178, r8d2178Ids } from '../shared/social/npcR8d2178'

describe('NPC 真诚姿', () => {
  it('每人都有真诚姿记录', () => {
    for (const key of Object.keys(R8D2178)) {
      const v = r8d2178Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2178Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2178)[0]
    const v = r8d2178Of(key)!
    v.text = '污染'
    expect(r8d2178Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2178Of(bad)).toBeNull()
      expect(r8d2178Line(bad)).toBe('')
      expect(r8d2178Level(bad)).toBe(0)
      expect(isR8D2178(bad)).toBe(false)
    }
  })

  it('r8d2178Ids 与表键一致', () => {
    expect(r8d2178Ids()).toEqual(Object.keys(R8D2178))
  })

  it('r8d2178Level / isR8D2178 一致', () => {
    for (const key of Object.keys(R8D2178)) expect(r8d2178Level(key)).toBe(r8d2178Of(key)!.level)
    const hit = Object.keys(R8D2178).find((k) => r8d2178Level(k) >= 3)!
    expect(isR8D2178(hit)).toBe(true)
    expect(isR8D2178('nope')).toBe(false)
  })

  it('r8d2178Line 含文字', () => {
    const key = Object.keys(R8D2178)[0]
    expect(r8d2178Line(key)).toContain(r8d2178Of(key)!.text)
  })
})
