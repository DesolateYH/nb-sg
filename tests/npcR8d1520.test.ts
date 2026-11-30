import { describe, it, expect } from 'vitest'
import { R8D1520, r8d1520Of, r8d1520Line, r8d1520Level, isR8D1520, r8d1520Ids } from '../shared/social/npcR8d1520'

describe('NPC 刻苦见', () => {
  it('每人都有刻苦见记录', () => {
    for (const key of Object.keys(R8D1520)) {
      const v = r8d1520Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1520Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1520)[0]
    const v = r8d1520Of(key)!
    v.text = '污染'
    expect(r8d1520Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1520Of(bad)).toBeNull()
      expect(r8d1520Line(bad)).toBe('')
      expect(r8d1520Level(bad)).toBe(0)
      expect(isR8D1520(bad)).toBe(false)
    }
  })

  it('r8d1520Ids 与表键一致', () => {
    expect(r8d1520Ids()).toEqual(Object.keys(R8D1520))
  })

  it('r8d1520Level / isR8D1520 一致', () => {
    for (const key of Object.keys(R8D1520)) expect(r8d1520Level(key)).toBe(r8d1520Of(key)!.level)
    const hit = Object.keys(R8D1520).find((k) => r8d1520Level(k) >= 5)!
    expect(isR8D1520(hit)).toBe(true)
    expect(isR8D1520('nope')).toBe(false)
  })

  it('r8d1520Line 含文字', () => {
    const key = Object.keys(R8D1520)[0]
    expect(r8d1520Line(key)).toContain(r8d1520Of(key)!.text)
  })
})
