import { describe, it, expect } from 'vitest'
import { R8D2166, r8d2166Of, r8d2166Line, r8d2166Level, isR8D2166, r8d2166Ids } from '../shared/social/npcR8d2166'

describe('NPC 自强姿', () => {
  it('每人都有自强姿记录', () => {
    for (const key of Object.keys(R8D2166)) {
      const v = r8d2166Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2166Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2166)[0]
    const v = r8d2166Of(key)!
    v.text = '污染'
    expect(r8d2166Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2166Of(bad)).toBeNull()
      expect(r8d2166Line(bad)).toBe('')
      expect(r8d2166Level(bad)).toBe(0)
      expect(isR8D2166(bad)).toBe(false)
    }
  })

  it('r8d2166Ids 与表键一致', () => {
    expect(r8d2166Ids()).toEqual(Object.keys(R8D2166))
  })

  it('r8d2166Level / isR8D2166 一致', () => {
    for (const key of Object.keys(R8D2166)) expect(r8d2166Level(key)).toBe(r8d2166Of(key)!.level)
    const hit = Object.keys(R8D2166).find((k) => r8d2166Level(k) >= 1)!
    expect(isR8D2166(hit)).toBe(true)
    expect(isR8D2166('nope')).toBe(false)
  })

  it('r8d2166Line 含文字', () => {
    const key = Object.keys(R8D2166)[0]
    expect(r8d2166Line(key)).toContain(r8d2166Of(key)!.text)
  })
})
