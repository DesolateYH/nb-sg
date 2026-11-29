import { describe, it, expect } from 'vitest'
import { R8D0906, r8d0906Of, r8d0906Line, r8d0906Level, isR8D0906, r8d0906Ids } from '../shared/social/npcR8d0906'

describe('NPC 果敢锋', () => {
  it('每人都有果敢锋记录', () => {
    for (const key of Object.keys(R8D0906)) {
      const v = r8d0906Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0906Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0906)[0]
    const v = r8d0906Of(key)!
    v.text = '污染'
    expect(r8d0906Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0906Of(bad)).toBeNull()
      expect(r8d0906Line(bad)).toBe('')
      expect(r8d0906Level(bad)).toBe(0)
      expect(isR8D0906(bad)).toBe(false)
    }
  })

  it('r8d0906Ids 与表键一致', () => {
    expect(r8d0906Ids()).toEqual(Object.keys(R8D0906))
  })

  it('r8d0906Level / isR8D0906 一致', () => {
    for (const key of Object.keys(R8D0906)) expect(r8d0906Level(key)).toBe(r8d0906Of(key)!.level)
    const hit = Object.keys(R8D0906).find((k) => r8d0906Level(k) >= 1)!
    expect(isR8D0906(hit)).toBe(true)
    expect(isR8D0906('nope')).toBe(false)
  })

  it('r8d0906Line 含文字', () => {
    const key = Object.keys(R8D0906)[0]
    expect(r8d0906Line(key)).toContain(r8d0906Of(key)!.text)
  })
})
