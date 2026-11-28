import { describe, it, expect } from 'vitest'
import { R8D0178, r8d0178Of, r8d0178Line, r8d0178Level, isR8D0178, r8d0178Ids } from '../shared/social/npcR8d0178'

describe('NPC 真诚感', () => {
  it('每人都有真诚感记录', () => {
    for (const key of Object.keys(R8D0178)) {
      const v = r8d0178Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0178Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0178)[0]
    const v = r8d0178Of(key)!
    v.text = '污染'
    expect(r8d0178Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0178Of(bad)).toBeNull()
      expect(r8d0178Line(bad)).toBe('')
      expect(r8d0178Level(bad)).toBe(0)
      expect(isR8D0178(bad)).toBe(false)
    }
  })

  it('r8d0178Ids 与表键一致', () => {
    expect(r8d0178Ids()).toEqual(Object.keys(R8D0178))
  })

  it('r8d0178Level / isR8D0178 一致', () => {
    for (const key of Object.keys(R8D0178)) expect(r8d0178Level(key)).toBe(r8d0178Of(key)!.level)
    const hit = Object.keys(R8D0178).find((k) => r8d0178Level(k) >= 3)!
    expect(isR8D0178(hit)).toBe(true)
    expect(isR8D0178('nope')).toBe(false)
  })

  it('r8d0178Line 含文字', () => {
    const key = Object.keys(R8D0178)[0]
    expect(r8d0178Line(key)).toContain(r8d0178Of(key)!.text)
  })
})
