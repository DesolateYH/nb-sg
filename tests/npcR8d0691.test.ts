import { describe, it, expect } from 'vitest'
import { R8D0691, r8d0691Of, r8d0691Line, r8d0691Level, isR8D0691, r8d0691Ids } from '../shared/social/npcR8d0691'

describe('NPC 负责韵', () => {
  it('每人都有负责韵记录', () => {
    for (const key of Object.keys(R8D0691)) {
      const v = r8d0691Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0691Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0691)[0]
    const v = r8d0691Of(key)!
    v.text = '污染'
    expect(r8d0691Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0691Of(bad)).toBeNull()
      expect(r8d0691Line(bad)).toBe('')
      expect(r8d0691Level(bad)).toBe(0)
      expect(isR8D0691(bad)).toBe(false)
    }
  })

  it('r8d0691Ids 与表键一致', () => {
    expect(r8d0691Ids()).toEqual(Object.keys(R8D0691))
  })

  it('r8d0691Level / isR8D0691 一致', () => {
    for (const key of Object.keys(R8D0691)) expect(r8d0691Level(key)).toBe(r8d0691Of(key)!.level)
    const hit = Object.keys(R8D0691).find((k) => r8d0691Level(k) >= 1)!
    expect(isR8D0691(hit)).toBe(true)
    expect(isR8D0691('nope')).toBe(false)
  })

  it('r8d0691Line 含文字', () => {
    const key = Object.keys(R8D0691)[0]
    expect(r8d0691Line(key)).toContain(r8d0691Of(key)!.text)
  })
})
