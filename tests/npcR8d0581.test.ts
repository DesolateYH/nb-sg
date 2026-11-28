import { describe, it, expect } from 'vitest'
import { R8D0581, r8d0581Of, r8d0581Line, r8d0581Level, isR8D0581, r8d0581Ids } from '../shared/social/npcR8d0581'

describe('NPC 体贴神', () => {
  it('每人都有体贴神记录', () => {
    for (const key of Object.keys(R8D0581)) {
      const v = r8d0581Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0581Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0581)[0]
    const v = r8d0581Of(key)!
    v.text = '污染'
    expect(r8d0581Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0581Of(bad)).toBeNull()
      expect(r8d0581Line(bad)).toBe('')
      expect(r8d0581Level(bad)).toBe(0)
      expect(isR8D0581(bad)).toBe(false)
    }
  })

  it('r8d0581Ids 与表键一致', () => {
    expect(r8d0581Ids()).toEqual(Object.keys(R8D0581))
  })

  it('r8d0581Level / isR8D0581 一致', () => {
    for (const key of Object.keys(R8D0581)) expect(r8d0581Level(key)).toBe(r8d0581Of(key)!.level)
    const hit = Object.keys(R8D0581).find((k) => r8d0581Level(k) >= 1)!
    expect(isR8D0581(hit)).toBe(true)
    expect(isR8D0581('nope')).toBe(false)
  })

  it('r8d0581Line 含文字', () => {
    const key = Object.keys(R8D0581)[0]
    expect(r8d0581Line(key)).toContain(r8d0581Of(key)!.text)
  })
})
