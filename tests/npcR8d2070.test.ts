import { describe, it, expect } from 'vitest'
import { R8D2070, r8d2070Of, r8d2070Line, r8d2070Level, isR8D2070, r8d2070Ids } from '../shared/social/npcR8d2070'

describe('NPC 无畏风', () => {
  it('每人都有无畏风记录', () => {
    for (const key of Object.keys(R8D2070)) {
      const v = r8d2070Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2070Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2070)[0]
    const v = r8d2070Of(key)!
    v.text = '污染'
    expect(r8d2070Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2070Of(bad)).toBeNull()
      expect(r8d2070Line(bad)).toBe('')
      expect(r8d2070Level(bad)).toBe(0)
      expect(isR8D2070(bad)).toBe(false)
    }
  })

  it('r8d2070Ids 与表键一致', () => {
    expect(r8d2070Ids()).toEqual(Object.keys(R8D2070))
  })

  it('r8d2070Level / isR8D2070 一致', () => {
    for (const key of Object.keys(R8D2070)) expect(r8d2070Level(key)).toBe(r8d2070Of(key)!.level)
    const hit = Object.keys(R8D2070).find((k) => r8d2070Level(k) >= 5)!
    expect(isR8D2070(hit)).toBe(true)
    expect(isR8D2070('nope')).toBe(false)
  })

  it('r8d2070Line 含文字', () => {
    const key = Object.keys(R8D2070)[0]
    expect(r8d2070Line(key)).toContain(r8d2070Of(key)!.text)
  })
})
