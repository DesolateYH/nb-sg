import { describe, it, expect } from 'vitest'
import { R8D1070, r8d1070Of, r8d1070Line, r8d1070Level, isR8D1070, r8d1070Ids } from '../shared/social/npcR8d1070'

describe('NPC 无畏志', () => {
  it('每人都有无畏志记录', () => {
    for (const key of Object.keys(R8D1070)) {
      const v = r8d1070Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1070Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1070)[0]
    const v = r8d1070Of(key)!
    v.text = '污染'
    expect(r8d1070Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1070Of(bad)).toBeNull()
      expect(r8d1070Line(bad)).toBe('')
      expect(r8d1070Level(bad)).toBe(0)
      expect(isR8D1070(bad)).toBe(false)
    }
  })

  it('r8d1070Ids 与表键一致', () => {
    expect(r8d1070Ids()).toEqual(Object.keys(R8D1070))
  })

  it('r8d1070Level / isR8D1070 一致', () => {
    for (const key of Object.keys(R8D1070)) expect(r8d1070Level(key)).toBe(r8d1070Of(key)!.level)
    const hit = Object.keys(R8D1070).find((k) => r8d1070Level(k) >= 5)!
    expect(isR8D1070(hit)).toBe(true)
    expect(isR8D1070('nope')).toBe(false)
  })

  it('r8d1070Line 含文字', () => {
    const key = Object.keys(R8D1070)[0]
    expect(r8d1070Line(key)).toContain(r8d1070Of(key)!.text)
  })
})
