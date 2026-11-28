import { describe, it, expect } from 'vitest'
import { R8D0101, r8d0101Of, r8d0101Line, r8d0101Level, isR8D0101, r8d0101Ids } from '../shared/social/npcR8d0101'

describe('NPC 聪慧感', () => {
  it('每人都有聪慧感记录', () => {
    for (const key of Object.keys(R8D0101)) {
      const v = r8d0101Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0101Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0101)[0]
    const v = r8d0101Of(key)!
    v.text = '污染'
    expect(r8d0101Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0101Of(bad)).toBeNull()
      expect(r8d0101Line(bad)).toBe('')
      expect(r8d0101Level(bad)).toBe(0)
      expect(isR8D0101(bad)).toBe(false)
    }
  })

  it('r8d0101Ids 与表键一致', () => {
    expect(r8d0101Ids()).toEqual(Object.keys(R8D0101))
  })

  it('r8d0101Level / isR8D0101 一致', () => {
    for (const key of Object.keys(R8D0101)) expect(r8d0101Level(key)).toBe(r8d0101Of(key)!.level)
    const hit = Object.keys(R8D0101).find((k) => r8d0101Level(k) >= 1)!
    expect(isR8D0101(hit)).toBe(true)
    expect(isR8D0101('nope')).toBe(false)
  })

  it('r8d0101Line 含文字', () => {
    const key = Object.keys(R8D0101)[0]
    expect(r8d0101Line(key)).toContain(r8d0101Of(key)!.text)
  })
})
