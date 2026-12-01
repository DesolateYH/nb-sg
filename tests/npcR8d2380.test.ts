import { describe, it, expect } from 'vitest'
import { R8D2380, r8d2380Of, r8d2380Line, r8d2380Level, isR8D2380, r8d2380Ids } from '../shared/social/npcR8d2380'

describe('NPC 温柔魂', () => {
  it('每人都有温柔魂记录', () => {
    for (const key of Object.keys(R8D2380)) {
      const v = r8d2380Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2380Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2380)[0]
    const v = r8d2380Of(key)!
    v.text = '污染'
    expect(r8d2380Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2380Of(bad)).toBeNull()
      expect(r8d2380Line(bad)).toBe('')
      expect(r8d2380Level(bad)).toBe(0)
      expect(isR8D2380(bad)).toBe(false)
    }
  })

  it('r8d2380Ids 与表键一致', () => {
    expect(r8d2380Ids()).toEqual(Object.keys(R8D2380))
  })

  it('r8d2380Level / isR8D2380 一致', () => {
    for (const key of Object.keys(R8D2380)) expect(r8d2380Level(key)).toBe(r8d2380Of(key)!.level)
    const hit = Object.keys(R8D2380).find((k) => r8d2380Level(k) >= 5)!
    expect(isR8D2380(hit)).toBe(true)
    expect(isR8D2380('nope')).toBe(false)
  })

  it('r8d2380Line 含文字', () => {
    const key = Object.keys(R8D2380)[0]
    expect(r8d2380Line(key)).toContain(r8d2380Of(key)!.text)
  })
})
