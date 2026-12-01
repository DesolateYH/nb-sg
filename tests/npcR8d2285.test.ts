import { describe, it, expect } from 'vitest'
import { R8D2285, r8d2285Of, r8d2285Line, r8d2285Level, isR8D2285, r8d2285Ids } from '../shared/social/npcR8d2285'

describe('NPC 节俭态', () => {
  it('每人都有节俭态记录', () => {
    for (const key of Object.keys(R8D2285)) {
      const v = r8d2285Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2285Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2285)[0]
    const v = r8d2285Of(key)!
    v.text = '污染'
    expect(r8d2285Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2285Of(bad)).toBeNull()
      expect(r8d2285Line(bad)).toBe('')
      expect(r8d2285Level(bad)).toBe(0)
      expect(isR8D2285(bad)).toBe(false)
    }
  })

  it('r8d2285Ids 与表键一致', () => {
    expect(r8d2285Ids()).toEqual(Object.keys(R8D2285))
  })

  it('r8d2285Level / isR8D2285 一致', () => {
    for (const key of Object.keys(R8D2285)) expect(r8d2285Level(key)).toBe(r8d2285Of(key)!.level)
    const hit = Object.keys(R8D2285).find((k) => r8d2285Level(k) >= 5)!
    expect(isR8D2285(hit)).toBe(true)
    expect(isR8D2285('nope')).toBe(false)
  })

  it('r8d2285Line 含文字', () => {
    const key = Object.keys(R8D2285)[0]
    expect(r8d2285Line(key)).toContain(r8d2285Of(key)!.text)
  })
})
