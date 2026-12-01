import { describe, it, expect } from 'vitest'
import { R8D2941, r8d2941Of, r8d2941Line, r8d2941Level, isR8D2941, r8d2941Ids } from '../shared/social/npcR8d2941'

describe('NPC 谦逊穆', () => {
  it('每人都有谦逊穆记录', () => {
    for (const key of Object.keys(R8D2941)) {
      const v = r8d2941Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2941Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2941)[0]
    const v = r8d2941Of(key)!
    v.text = '污染'
    expect(r8d2941Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2941Of(bad)).toBeNull()
      expect(r8d2941Line(bad)).toBe('')
      expect(r8d2941Level(bad)).toBe(0)
      expect(isR8D2941(bad)).toBe(false)
    }
  })

  it('r8d2941Ids 与表键一致', () => {
    expect(r8d2941Ids()).toEqual(Object.keys(R8D2941))
  })

  it('r8d2941Level / isR8D2941 一致', () => {
    for (const key of Object.keys(R8D2941)) expect(r8d2941Level(key)).toBe(r8d2941Of(key)!.level)
    const hit = Object.keys(R8D2941).find((k) => r8d2941Level(k) >= 1)!
    expect(isR8D2941(hit)).toBe(true)
    expect(isR8D2941('nope')).toBe(false)
  })

  it('r8d2941Line 含文字', () => {
    const key = Object.keys(R8D2941)[0]
    expect(r8d2941Line(key)).toContain(r8d2941Of(key)!.text)
  })
})
