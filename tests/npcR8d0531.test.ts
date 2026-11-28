import { describe, it, expect } from 'vitest'
import { R8D0531, r8d0531Of, r8d0531Line, r8d0531Level, isR8D0531, r8d0531Ids } from '../shared/social/npcR8d0531'

describe('NPC 热忱神', () => {
  it('每人都有热忱神记录', () => {
    for (const key of Object.keys(R8D0531)) {
      const v = r8d0531Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0531Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0531)[0]
    const v = r8d0531Of(key)!
    v.text = '污染'
    expect(r8d0531Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0531Of(bad)).toBeNull()
      expect(r8d0531Line(bad)).toBe('')
      expect(r8d0531Level(bad)).toBe(0)
      expect(isR8D0531(bad)).toBe(false)
    }
  })

  it('r8d0531Ids 与表键一致', () => {
    expect(r8d0531Ids()).toEqual(Object.keys(R8D0531))
  })

  it('r8d0531Level / isR8D0531 一致', () => {
    for (const key of Object.keys(R8D0531)) expect(r8d0531Level(key)).toBe(r8d0531Of(key)!.level)
    const hit = Object.keys(R8D0531).find((k) => r8d0531Level(k) >= 1)!
    expect(isR8D0531(hit)).toBe(true)
    expect(isR8D0531('nope')).toBe(false)
  })

  it('r8d0531Line 含文字', () => {
    const key = Object.keys(R8D0531)[0]
    expect(r8d0531Line(key)).toContain(r8d0531Of(key)!.text)
  })
})
