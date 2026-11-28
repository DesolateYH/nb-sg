import { describe, it, expect } from 'vitest'
import { R8D0042, r8d0042Of, r8d0042Line, r8d0042Level, isR8D0042, r8d0042Ids } from '../shared/social/npcR8d0042'

describe('NPC 虚心度', () => {
  it('每人都有虚心度记录', () => {
    for (const key of Object.keys(R8D0042)) {
      const v = r8d0042Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0042Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0042)[0]
    const v = r8d0042Of(key)!
    v.text = '污染'
    expect(r8d0042Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0042Of(bad)).toBeNull()
      expect(r8d0042Line(bad)).toBe('')
      expect(r8d0042Level(bad)).toBe(0)
      expect(isR8D0042(bad)).toBe(false)
    }
  })

  it('r8d0042Ids 与表键一致', () => {
    expect(r8d0042Ids()).toEqual(Object.keys(R8D0042))
  })

  it('r8d0042Level / isR8D0042 一致', () => {
    for (const key of Object.keys(R8D0042)) expect(r8d0042Level(key)).toBe(r8d0042Of(key)!.level)
    const hit = Object.keys(R8D0042).find((k) => r8d0042Level(k) >= 2)!
    expect(isR8D0042(hit)).toBe(true)
    expect(isR8D0042('nope')).toBe(false)
  })

  it('r8d0042Line 含文字', () => {
    const key = Object.keys(R8D0042)[0]
    expect(r8d0042Line(key)).toContain(r8d0042Of(key)!.text)
  })
})
