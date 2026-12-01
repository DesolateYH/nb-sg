import { describe, it, expect } from 'vitest'
import { R8D2360, r8d2360Of, r8d2360Line, r8d2360Level, isR8D2360, r8d2360Ids } from '../shared/social/npcR8d2360'

describe('NPC 朴实魂', () => {
  it('每人都有朴实魂记录', () => {
    for (const key of Object.keys(R8D2360)) {
      const v = r8d2360Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2360Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2360)[0]
    const v = r8d2360Of(key)!
    v.text = '污染'
    expect(r8d2360Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2360Of(bad)).toBeNull()
      expect(r8d2360Line(bad)).toBe('')
      expect(r8d2360Level(bad)).toBe(0)
      expect(isR8D2360(bad)).toBe(false)
    }
  })

  it('r8d2360Ids 与表键一致', () => {
    expect(r8d2360Ids()).toEqual(Object.keys(R8D2360))
  })

  it('r8d2360Level / isR8D2360 一致', () => {
    for (const key of Object.keys(R8D2360)) expect(r8d2360Level(key)).toBe(r8d2360Of(key)!.level)
    const hit = Object.keys(R8D2360).find((k) => r8d2360Level(k) >= 5)!
    expect(isR8D2360(hit)).toBe(true)
    expect(isR8D2360('nope')).toBe(false)
  })

  it('r8d2360Line 含文字', () => {
    const key = Object.keys(R8D2360)[0]
    expect(r8d2360Line(key)).toContain(r8d2360Of(key)!.text)
  })
})
