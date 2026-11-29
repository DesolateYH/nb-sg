import { describe, it, expect } from 'vitest'
import { R8D0768, r8d0768Of, r8d0768Line, r8d0768Level, isR8D0768, r8d0768Ids } from '../shared/social/npcR8d0768'

describe('NPC 勇猛骨', () => {
  it('每人都有勇猛骨记录', () => {
    for (const key of Object.keys(R8D0768)) {
      const v = r8d0768Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0768Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0768)[0]
    const v = r8d0768Of(key)!
    v.text = '污染'
    expect(r8d0768Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0768Of(bad)).toBeNull()
      expect(r8d0768Line(bad)).toBe('')
      expect(r8d0768Level(bad)).toBe(0)
      expect(isR8D0768(bad)).toBe(false)
    }
  })

  it('r8d0768Ids 与表键一致', () => {
    expect(r8d0768Ids()).toEqual(Object.keys(R8D0768))
  })

  it('r8d0768Level / isR8D0768 一致', () => {
    for (const key of Object.keys(R8D0768)) expect(r8d0768Level(key)).toBe(r8d0768Of(key)!.level)
    const hit = Object.keys(R8D0768).find((k) => r8d0768Level(k) >= 3)!
    expect(isR8D0768(hit)).toBe(true)
    expect(isR8D0768('nope')).toBe(false)
  })

  it('r8d0768Line 含文字', () => {
    const key = Object.keys(R8D0768)[0]
    expect(r8d0768Line(key)).toContain(r8d0768Of(key)!.text)
  })
})
