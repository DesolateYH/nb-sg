import { describe, it, expect } from 'vitest'
import { R8D2768, r8d2768Of, r8d2768Line, r8d2768Level, isR8D2768, r8d2768Ids } from '../shared/social/npcR8d2768'

describe('NPC 勇猛朗', () => {
  it('每人都有勇猛朗记录', () => {
    for (const key of Object.keys(R8D2768)) {
      const v = r8d2768Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2768Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2768)[0]
    const v = r8d2768Of(key)!
    v.text = '污染'
    expect(r8d2768Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2768Of(bad)).toBeNull()
      expect(r8d2768Line(bad)).toBe('')
      expect(r8d2768Level(bad)).toBe(0)
      expect(isR8D2768(bad)).toBe(false)
    }
  })

  it('r8d2768Ids 与表键一致', () => {
    expect(r8d2768Ids()).toEqual(Object.keys(R8D2768))
  })

  it('r8d2768Level / isR8D2768 一致', () => {
    for (const key of Object.keys(R8D2768)) expect(r8d2768Level(key)).toBe(r8d2768Of(key)!.level)
    const hit = Object.keys(R8D2768).find((k) => r8d2768Level(k) >= 3)!
    expect(isR8D2768(hit)).toBe(true)
    expect(isR8D2768('nope')).toBe(false)
  })

  it('r8d2768Line 含文字', () => {
    const key = Object.keys(R8D2768)[0]
    expect(r8d2768Line(key)).toContain(r8d2768Of(key)!.text)
  })
})
