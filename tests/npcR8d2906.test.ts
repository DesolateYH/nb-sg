import { describe, it, expect } from 'vitest'
import { R8D2906, r8d2906Of, r8d2906Line, r8d2906Level, isR8D2906, r8d2906Ids } from '../shared/social/npcR8d2906'

describe('NPC 果敢穆', () => {
  it('每人都有果敢穆记录', () => {
    for (const key of Object.keys(R8D2906)) {
      const v = r8d2906Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2906Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2906)[0]
    const v = r8d2906Of(key)!
    v.text = '污染'
    expect(r8d2906Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2906Of(bad)).toBeNull()
      expect(r8d2906Line(bad)).toBe('')
      expect(r8d2906Level(bad)).toBe(0)
      expect(isR8D2906(bad)).toBe(false)
    }
  })

  it('r8d2906Ids 与表键一致', () => {
    expect(r8d2906Ids()).toEqual(Object.keys(R8D2906))
  })

  it('r8d2906Level / isR8D2906 一致', () => {
    for (const key of Object.keys(R8D2906)) expect(r8d2906Level(key)).toBe(r8d2906Of(key)!.level)
    const hit = Object.keys(R8D2906).find((k) => r8d2906Level(k) >= 1)!
    expect(isR8D2906(hit)).toBe(true)
    expect(isR8D2906('nope')).toBe(false)
  })

  it('r8d2906Line 含文字', () => {
    const key = Object.keys(R8D2906)[0]
    expect(r8d2906Line(key)).toContain(r8d2906Of(key)!.text)
  })
})
