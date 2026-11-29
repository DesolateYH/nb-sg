import { describe, it, expect } from 'vitest'
import { R8D0624, r8d0624Of, r8d0624Line, r8d0624Level, isR8D0624, r8d0624Ids } from '../shared/social/npcR8d0624'

describe('NPC 细心韵', () => {
  it('每人都有细心韵记录', () => {
    for (const key of Object.keys(R8D0624)) {
      const v = r8d0624Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0624Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0624)[0]
    const v = r8d0624Of(key)!
    v.text = '污染'
    expect(r8d0624Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0624Of(bad)).toBeNull()
      expect(r8d0624Line(bad)).toBe('')
      expect(r8d0624Level(bad)).toBe(0)
      expect(isR8D0624(bad)).toBe(false)
    }
  })

  it('r8d0624Ids 与表键一致', () => {
    expect(r8d0624Ids()).toEqual(Object.keys(R8D0624))
  })

  it('r8d0624Level / isR8D0624 一致', () => {
    for (const key of Object.keys(R8D0624)) expect(r8d0624Level(key)).toBe(r8d0624Of(key)!.level)
    const hit = Object.keys(R8D0624).find((k) => r8d0624Level(k) >= 4)!
    expect(isR8D0624(hit)).toBe(true)
    expect(isR8D0624('nope')).toBe(false)
  })

  it('r8d0624Line 含文字', () => {
    const key = Object.keys(R8D0624)[0]
    expect(r8d0624Line(key)).toContain(r8d0624Of(key)!.text)
  })
})
