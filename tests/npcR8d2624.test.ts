import { describe, it, expect } from 'vitest'
import { R8D2624, r8d2624Of, r8d2624Line, r8d2624Level, isR8D2624, r8d2624Ids } from '../shared/social/npcR8d2624'

describe('NPC 细心韧', () => {
  it('每人都有细心韧记录', () => {
    for (const key of Object.keys(R8D2624)) {
      const v = r8d2624Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2624Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2624)[0]
    const v = r8d2624Of(key)!
    v.text = '污染'
    expect(r8d2624Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2624Of(bad)).toBeNull()
      expect(r8d2624Line(bad)).toBe('')
      expect(r8d2624Level(bad)).toBe(0)
      expect(isR8D2624(bad)).toBe(false)
    }
  })

  it('r8d2624Ids 与表键一致', () => {
    expect(r8d2624Ids()).toEqual(Object.keys(R8D2624))
  })

  it('r8d2624Level / isR8D2624 一致', () => {
    for (const key of Object.keys(R8D2624)) expect(r8d2624Level(key)).toBe(r8d2624Of(key)!.level)
    const hit = Object.keys(R8D2624).find((k) => r8d2624Level(k) >= 4)!
    expect(isR8D2624(hit)).toBe(true)
    expect(isR8D2624('nope')).toBe(false)
  })

  it('r8d2624Line 含文字', () => {
    const key = Object.keys(R8D2624)[0]
    expect(r8d2624Line(key)).toContain(r8d2624Of(key)!.text)
  })
})
