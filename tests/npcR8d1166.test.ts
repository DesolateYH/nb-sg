import { describe, it, expect } from 'vitest'
import { R8D1166, r8d1166Of, r8d1166Line, r8d1166Level, isR8D1166, r8d1166Ids } from '../shared/social/npcR8d1166'

describe('NPC 自强情', () => {
  it('每人都有自强情记录', () => {
    for (const key of Object.keys(R8D1166)) {
      const v = r8d1166Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1166Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1166)[0]
    const v = r8d1166Of(key)!
    v.text = '污染'
    expect(r8d1166Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1166Of(bad)).toBeNull()
      expect(r8d1166Line(bad)).toBe('')
      expect(r8d1166Level(bad)).toBe(0)
      expect(isR8D1166(bad)).toBe(false)
    }
  })

  it('r8d1166Ids 与表键一致', () => {
    expect(r8d1166Ids()).toEqual(Object.keys(R8D1166))
  })

  it('r8d1166Level / isR8D1166 一致', () => {
    for (const key of Object.keys(R8D1166)) expect(r8d1166Level(key)).toBe(r8d1166Of(key)!.level)
    const hit = Object.keys(R8D1166).find((k) => r8d1166Level(k) >= 1)!
    expect(isR8D1166(hit)).toBe(true)
    expect(isR8D1166('nope')).toBe(false)
  })

  it('r8d1166Line 含文字', () => {
    const key = Object.keys(R8D1166)[0]
    expect(r8d1166Line(key)).toContain(r8d1166Of(key)!.text)
  })
})
