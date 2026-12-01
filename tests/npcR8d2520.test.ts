import { describe, it, expect } from 'vitest'
import { R8D2520, r8d2520Of, r8d2520Line, r8d2520Level, isR8D2520, r8d2520Ids } from '../shared/social/npcR8d2520'

describe('NPC 刻苦锐', () => {
  it('每人都有刻苦锐记录', () => {
    for (const key of Object.keys(R8D2520)) {
      const v = r8d2520Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2520Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2520)[0]
    const v = r8d2520Of(key)!
    v.text = '污染'
    expect(r8d2520Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2520Of(bad)).toBeNull()
      expect(r8d2520Line(bad)).toBe('')
      expect(r8d2520Level(bad)).toBe(0)
      expect(isR8D2520(bad)).toBe(false)
    }
  })

  it('r8d2520Ids 与表键一致', () => {
    expect(r8d2520Ids()).toEqual(Object.keys(R8D2520))
  })

  it('r8d2520Level / isR8D2520 一致', () => {
    for (const key of Object.keys(R8D2520)) expect(r8d2520Level(key)).toBe(r8d2520Of(key)!.level)
    const hit = Object.keys(R8D2520).find((k) => r8d2520Level(k) >= 5)!
    expect(isR8D2520(hit)).toBe(true)
    expect(isR8D2520('nope')).toBe(false)
  })

  it('r8d2520Line 含文字', () => {
    const key = Object.keys(R8D2520)[0]
    expect(r8d2520Line(key)).toContain(r8d2520Of(key)!.text)
  })
})
