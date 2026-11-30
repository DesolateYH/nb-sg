import { describe, it, expect } from 'vitest'
import { R8D1533, r8d1533Of, r8d1533Line, r8d1533Level, isR8D1533, r8d1533Ids } from '../shared/social/npcR8d1533'

describe('NPC 开朗见', () => {
  it('每人都有开朗见记录', () => {
    for (const key of Object.keys(R8D1533)) {
      const v = r8d1533Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1533Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1533)[0]
    const v = r8d1533Of(key)!
    v.text = '污染'
    expect(r8d1533Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1533Of(bad)).toBeNull()
      expect(r8d1533Line(bad)).toBe('')
      expect(r8d1533Level(bad)).toBe(0)
      expect(isR8D1533(bad)).toBe(false)
    }
  })

  it('r8d1533Ids 与表键一致', () => {
    expect(r8d1533Ids()).toEqual(Object.keys(R8D1533))
  })

  it('r8d1533Level / isR8D1533 一致', () => {
    for (const key of Object.keys(R8D1533)) expect(r8d1533Level(key)).toBe(r8d1533Of(key)!.level)
    const hit = Object.keys(R8D1533).find((k) => r8d1533Level(k) >= 3)!
    expect(isR8D1533(hit)).toBe(true)
    expect(isR8D1533('nope')).toBe(false)
  })

  it('r8d1533Line 含文字', () => {
    const key = Object.keys(R8D1533)[0]
    expect(r8d1533Line(key)).toContain(r8d1533Of(key)!.text)
  })
})
