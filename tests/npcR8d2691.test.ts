import { describe, it, expect } from 'vitest'
import { R8D2691, r8d2691Of, r8d2691Line, r8d2691Level, isR8D2691, r8d2691Ids } from '../shared/social/npcR8d2691'

describe('NPC 负责韧', () => {
  it('每人都有负责韧记录', () => {
    for (const key of Object.keys(R8D2691)) {
      const v = r8d2691Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2691Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2691)[0]
    const v = r8d2691Of(key)!
    v.text = '污染'
    expect(r8d2691Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2691Of(bad)).toBeNull()
      expect(r8d2691Line(bad)).toBe('')
      expect(r8d2691Level(bad)).toBe(0)
      expect(isR8D2691(bad)).toBe(false)
    }
  })

  it('r8d2691Ids 与表键一致', () => {
    expect(r8d2691Ids()).toEqual(Object.keys(R8D2691))
  })

  it('r8d2691Level / isR8D2691 一致', () => {
    for (const key of Object.keys(R8D2691)) expect(r8d2691Level(key)).toBe(r8d2691Of(key)!.level)
    const hit = Object.keys(R8D2691).find((k) => r8d2691Level(k) >= 1)!
    expect(isR8D2691(hit)).toBe(true)
    expect(isR8D2691('nope')).toBe(false)
  })

  it('r8d2691Line 含文字', () => {
    const key = Object.keys(R8D2691)[0]
    expect(r8d2691Line(key)).toContain(r8d2691Of(key)!.text)
  })
})
