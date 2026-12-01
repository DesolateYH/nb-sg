import { describe, it, expect } from 'vitest'
import { R8D2781, r8d2781Of, r8d2781Line, r8d2781Level, isR8D2781, r8d2781Ids } from '../shared/social/npcR8d2781'

describe('NPC 体贴朗', () => {
  it('每人都有体贴朗记录', () => {
    for (const key of Object.keys(R8D2781)) {
      const v = r8d2781Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2781Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2781)[0]
    const v = r8d2781Of(key)!
    v.text = '污染'
    expect(r8d2781Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2781Of(bad)).toBeNull()
      expect(r8d2781Line(bad)).toBe('')
      expect(r8d2781Level(bad)).toBe(0)
      expect(isR8D2781(bad)).toBe(false)
    }
  })

  it('r8d2781Ids 与表键一致', () => {
    expect(r8d2781Ids()).toEqual(Object.keys(R8D2781))
  })

  it('r8d2781Level / isR8D2781 一致', () => {
    for (const key of Object.keys(R8D2781)) expect(r8d2781Level(key)).toBe(r8d2781Of(key)!.level)
    const hit = Object.keys(R8D2781).find((k) => r8d2781Level(k) >= 1)!
    expect(isR8D2781(hit)).toBe(true)
    expect(isR8D2781('nope')).toBe(false)
  })

  it('r8d2781Line 含文字', () => {
    const key = Object.keys(R8D2781)[0]
    expect(r8d2781Line(key)).toContain(r8d2781Of(key)!.text)
  })
})
