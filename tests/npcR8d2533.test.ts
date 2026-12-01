import { describe, it, expect } from 'vitest'
import { R8D2533, r8d2533Of, r8d2533Line, r8d2533Level, isR8D2533, r8d2533Ids } from '../shared/social/npcR8d2533'

describe('NPC 开朗锐', () => {
  it('每人都有开朗锐记录', () => {
    for (const key of Object.keys(R8D2533)) {
      const v = r8d2533Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2533Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2533)[0]
    const v = r8d2533Of(key)!
    v.text = '污染'
    expect(r8d2533Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2533Of(bad)).toBeNull()
      expect(r8d2533Line(bad)).toBe('')
      expect(r8d2533Level(bad)).toBe(0)
      expect(isR8D2533(bad)).toBe(false)
    }
  })

  it('r8d2533Ids 与表键一致', () => {
    expect(r8d2533Ids()).toEqual(Object.keys(R8D2533))
  })

  it('r8d2533Level / isR8D2533 一致', () => {
    for (const key of Object.keys(R8D2533)) expect(r8d2533Level(key)).toBe(r8d2533Of(key)!.level)
    const hit = Object.keys(R8D2533).find((k) => r8d2533Level(k) >= 3)!
    expect(isR8D2533(hit)).toBe(true)
    expect(isR8D2533('nope')).toBe(false)
  })

  it('r8d2533Line 含文字', () => {
    const key = Object.keys(R8D2533)[0]
    expect(r8d2533Line(key)).toContain(r8d2533Of(key)!.text)
  })
})
