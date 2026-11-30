import { describe, it, expect } from 'vitest'
import { R8D1101, r8d1101Of, r8d1101Line, r8d1101Level, isR8D1101, r8d1101Ids } from '../shared/social/npcR8d1101'

describe('NPC 聪慧情', () => {
  it('每人都有聪慧情记录', () => {
    for (const key of Object.keys(R8D1101)) {
      const v = r8d1101Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1101Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1101)[0]
    const v = r8d1101Of(key)!
    v.text = '污染'
    expect(r8d1101Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1101Of(bad)).toBeNull()
      expect(r8d1101Line(bad)).toBe('')
      expect(r8d1101Level(bad)).toBe(0)
      expect(isR8D1101(bad)).toBe(false)
    }
  })

  it('r8d1101Ids 与表键一致', () => {
    expect(r8d1101Ids()).toEqual(Object.keys(R8D1101))
  })

  it('r8d1101Level / isR8D1101 一致', () => {
    for (const key of Object.keys(R8D1101)) expect(r8d1101Level(key)).toBe(r8d1101Of(key)!.level)
    const hit = Object.keys(R8D1101).find((k) => r8d1101Level(k) >= 1)!
    expect(isR8D1101(hit)).toBe(true)
    expect(isR8D1101('nope')).toBe(false)
  })

  it('r8d1101Line 含文字', () => {
    const key = Object.keys(R8D1101)[0]
    expect(r8d1101Line(key)).toContain(r8d1101Of(key)!.text)
  })
})
