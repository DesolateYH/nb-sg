import { describe, it, expect } from 'vitest'
import { R8D0520, r8d0520Of, r8d0520Line, r8d0520Level, isR8D0520, r8d0520Ids } from '../shared/social/npcR8d0520'

describe('NPC 刻苦神', () => {
  it('每人都有刻苦神记录', () => {
    for (const key of Object.keys(R8D0520)) {
      const v = r8d0520Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0520Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0520)[0]
    const v = r8d0520Of(key)!
    v.text = '污染'
    expect(r8d0520Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0520Of(bad)).toBeNull()
      expect(r8d0520Line(bad)).toBe('')
      expect(r8d0520Level(bad)).toBe(0)
      expect(isR8D0520(bad)).toBe(false)
    }
  })

  it('r8d0520Ids 与表键一致', () => {
    expect(r8d0520Ids()).toEqual(Object.keys(R8D0520))
  })

  it('r8d0520Level / isR8D0520 一致', () => {
    for (const key of Object.keys(R8D0520)) expect(r8d0520Level(key)).toBe(r8d0520Of(key)!.level)
    const hit = Object.keys(R8D0520).find((k) => r8d0520Level(k) >= 5)!
    expect(isR8D0520(hit)).toBe(true)
    expect(isR8D0520('nope')).toBe(false)
  })

  it('r8d0520Line 含文字', () => {
    const key = Object.keys(R8D0520)[0]
    expect(r8d0520Line(key)).toContain(r8d0520Of(key)!.text)
  })
})
