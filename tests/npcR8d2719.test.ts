import { describe, it, expect } from 'vitest'
import { R8D2719, r8d2719Of, r8d2719Line, r8d2719Level, isR8D2719, r8d2719Ids } from '../shared/social/npcR8d2719'

describe('NPC 勤快朗', () => {
  it('每人都有勤快朗记录', () => {
    for (const key of Object.keys(R8D2719)) {
      const v = r8d2719Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2719Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2719)[0]
    const v = r8d2719Of(key)!
    v.text = '污染'
    expect(r8d2719Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2719Of(bad)).toBeNull()
      expect(r8d2719Line(bad)).toBe('')
      expect(r8d2719Level(bad)).toBe(0)
      expect(isR8D2719(bad)).toBe(false)
    }
  })

  it('r8d2719Ids 与表键一致', () => {
    expect(r8d2719Ids()).toEqual(Object.keys(R8D2719))
  })

  it('r8d2719Level / isR8D2719 一致', () => {
    for (const key of Object.keys(R8D2719)) expect(r8d2719Level(key)).toBe(r8d2719Of(key)!.level)
    const hit = Object.keys(R8D2719).find((k) => r8d2719Level(k) >= 4)!
    expect(isR8D2719(hit)).toBe(true)
    expect(isR8D2719('nope')).toBe(false)
  })

  it('r8d2719Line 含文字', () => {
    const key = Object.keys(R8D2719)[0]
    expect(r8d2719Line(key)).toContain(r8d2719Of(key)!.text)
  })
})
