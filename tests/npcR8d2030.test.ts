import { describe, it, expect } from 'vitest'
import { R8D2030, r8d2030Of, r8d2030Line, r8d2030Level, isR8D2030, r8d2030Ids } from '../shared/social/npcR8d2030'

describe('NPC 诚恳风', () => {
  it('每人都有诚恳风记录', () => {
    for (const key of Object.keys(R8D2030)) {
      const v = r8d2030Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2030Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2030)[0]
    const v = r8d2030Of(key)!
    v.text = '污染'
    expect(r8d2030Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2030Of(bad)).toBeNull()
      expect(r8d2030Line(bad)).toBe('')
      expect(r8d2030Level(bad)).toBe(0)
      expect(isR8D2030(bad)).toBe(false)
    }
  })

  it('r8d2030Ids 与表键一致', () => {
    expect(r8d2030Ids()).toEqual(Object.keys(R8D2030))
  })

  it('r8d2030Level / isR8D2030 一致', () => {
    for (const key of Object.keys(R8D2030)) expect(r8d2030Level(key)).toBe(r8d2030Of(key)!.level)
    const hit = Object.keys(R8D2030).find((k) => r8d2030Level(k) >= 5)!
    expect(isR8D2030(hit)).toBe(true)
    expect(isR8D2030('nope')).toBe(false)
  })

  it('r8d2030Line 含文字', () => {
    const key = Object.keys(R8D2030)[0]
    expect(r8d2030Line(key)).toContain(r8d2030Of(key)!.text)
  })
})
