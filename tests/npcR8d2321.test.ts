import { describe, it, expect } from 'vitest'
import { R8D2321, r8d2321Of, r8d2321Line, r8d2321Level, isR8D2321, r8d2321Ids } from '../shared/social/npcR8d2321'

describe('NPC 认真魂', () => {
  it('每人都有认真魂记录', () => {
    for (const key of Object.keys(R8D2321)) {
      const v = r8d2321Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2321Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2321)[0]
    const v = r8d2321Of(key)!
    v.text = '污染'
    expect(r8d2321Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2321Of(bad)).toBeNull()
      expect(r8d2321Line(bad)).toBe('')
      expect(r8d2321Level(bad)).toBe(0)
      expect(isR8D2321(bad)).toBe(false)
    }
  })

  it('r8d2321Ids 与表键一致', () => {
    expect(r8d2321Ids()).toEqual(Object.keys(R8D2321))
  })

  it('r8d2321Level / isR8D2321 一致', () => {
    for (const key of Object.keys(R8D2321)) expect(r8d2321Level(key)).toBe(r8d2321Of(key)!.level)
    const hit = Object.keys(R8D2321).find((k) => r8d2321Level(k) >= 1)!
    expect(isR8D2321(hit)).toBe(true)
    expect(isR8D2321('nope')).toBe(false)
  })

  it('r8d2321Line 含文字', () => {
    const key = Object.keys(R8D2321)[0]
    expect(r8d2321Line(key)).toContain(r8d2321Of(key)!.text)
  })
})
