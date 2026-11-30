import { describe, it, expect } from 'vitest'
import { R8D1042, r8d1042Of, r8d1042Line, r8d1042Level, isR8D1042, r8d1042Ids } from '../shared/social/npcR8d1042'

describe('NPC 虚心志', () => {
  it('每人都有虚心志记录', () => {
    for (const key of Object.keys(R8D1042)) {
      const v = r8d1042Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1042Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1042)[0]
    const v = r8d1042Of(key)!
    v.text = '污染'
    expect(r8d1042Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1042Of(bad)).toBeNull()
      expect(r8d1042Line(bad)).toBe('')
      expect(r8d1042Level(bad)).toBe(0)
      expect(isR8D1042(bad)).toBe(false)
    }
  })

  it('r8d1042Ids 与表键一致', () => {
    expect(r8d1042Ids()).toEqual(Object.keys(R8D1042))
  })

  it('r8d1042Level / isR8D1042 一致', () => {
    for (const key of Object.keys(R8D1042)) expect(r8d1042Level(key)).toBe(r8d1042Of(key)!.level)
    const hit = Object.keys(R8D1042).find((k) => r8d1042Level(k) >= 2)!
    expect(isR8D1042(hit)).toBe(true)
    expect(isR8D1042('nope')).toBe(false)
  })

  it('r8d1042Line 含文字', () => {
    const key = Object.keys(R8D1042)[0]
    expect(r8d1042Line(key)).toContain(r8d1042Of(key)!.text)
  })
})
