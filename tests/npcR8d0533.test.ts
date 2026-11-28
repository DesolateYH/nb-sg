import { describe, it, expect } from 'vitest'
import { R8D0533, r8d0533Of, r8d0533Line, r8d0533Level, isR8D0533, r8d0533Ids } from '../shared/social/npcR8d0533'

describe('NPC 开朗神', () => {
  it('每人都有开朗神记录', () => {
    for (const key of Object.keys(R8D0533)) {
      const v = r8d0533Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0533Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0533)[0]
    const v = r8d0533Of(key)!
    v.text = '污染'
    expect(r8d0533Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0533Of(bad)).toBeNull()
      expect(r8d0533Line(bad)).toBe('')
      expect(r8d0533Level(bad)).toBe(0)
      expect(isR8D0533(bad)).toBe(false)
    }
  })

  it('r8d0533Ids 与表键一致', () => {
    expect(r8d0533Ids()).toEqual(Object.keys(R8D0533))
  })

  it('r8d0533Level / isR8D0533 一致', () => {
    for (const key of Object.keys(R8D0533)) expect(r8d0533Level(key)).toBe(r8d0533Of(key)!.level)
    const hit = Object.keys(R8D0533).find((k) => r8d0533Level(k) >= 3)!
    expect(isR8D0533(hit)).toBe(true)
    expect(isR8D0533('nope')).toBe(false)
  })

  it('r8d0533Line 含文字', () => {
    const key = Object.keys(R8D0533)[0]
    expect(r8d0533Line(key)).toContain(r8d0533Of(key)!.text)
  })
})
