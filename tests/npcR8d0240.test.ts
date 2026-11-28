import { describe, it, expect } from 'vitest'
import { R8D0240, r8d0240Of, r8d0240Line, r8d0240Level, isR8D0240, r8d0240Ids } from '../shared/social/npcR8d0240'

describe('NPC 亲切性', () => {
  it('每人都有亲切性记录', () => {
    for (const key of Object.keys(R8D0240)) {
      const v = r8d0240Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0240Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0240)[0]
    const v = r8d0240Of(key)!
    v.text = '污染'
    expect(r8d0240Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0240Of(bad)).toBeNull()
      expect(r8d0240Line(bad)).toBe('')
      expect(r8d0240Level(bad)).toBe(0)
      expect(isR8D0240(bad)).toBe(false)
    }
  })

  it('r8d0240Ids 与表键一致', () => {
    expect(r8d0240Ids()).toEqual(Object.keys(R8D0240))
  })

  it('r8d0240Level / isR8D0240 一致', () => {
    for (const key of Object.keys(R8D0240)) expect(r8d0240Level(key)).toBe(r8d0240Of(key)!.level)
    const hit = Object.keys(R8D0240).find((k) => r8d0240Level(k) >= 5)!
    expect(isR8D0240(hit)).toBe(true)
    expect(isR8D0240('nope')).toBe(false)
  })

  it('r8d0240Line 含文字', () => {
    const key = Object.keys(R8D0240)[0]
    expect(r8d0240Line(key)).toContain(r8d0240Of(key)!.text)
  })
})
