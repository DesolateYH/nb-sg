import { describe, it, expect } from 'vitest'
import { R8D2024, r8d2024Of, r8d2024Line, r8d2024Level, isR8D2024, r8d2024Ids } from '../shared/social/npcR8d2024'

describe('NPC 细心风', () => {
  it('每人都有细心风记录', () => {
    for (const key of Object.keys(R8D2024)) {
      const v = r8d2024Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2024Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2024)[0]
    const v = r8d2024Of(key)!
    v.text = '污染'
    expect(r8d2024Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2024Of(bad)).toBeNull()
      expect(r8d2024Line(bad)).toBe('')
      expect(r8d2024Level(bad)).toBe(0)
      expect(isR8D2024(bad)).toBe(false)
    }
  })

  it('r8d2024Ids 与表键一致', () => {
    expect(r8d2024Ids()).toEqual(Object.keys(R8D2024))
  })

  it('r8d2024Level / isR8D2024 一致', () => {
    for (const key of Object.keys(R8D2024)) expect(r8d2024Level(key)).toBe(r8d2024Of(key)!.level)
    const hit = Object.keys(R8D2024).find((k) => r8d2024Level(k) >= 4)!
    expect(isR8D2024(hit)).toBe(true)
    expect(isR8D2024('nope')).toBe(false)
  })

  it('r8d2024Line 含文字', () => {
    const key = Object.keys(R8D2024)[0]
    expect(r8d2024Line(key)).toContain(r8d2024Of(key)!.text)
  })
})
