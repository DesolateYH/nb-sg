import { describe, it, expect } from 'vitest'
import { R8D2388, r8d2388Of, r8d2388Line, r8d2388Level, isR8D2388, r8d2388Ids } from '../shared/social/npcR8d2388'

describe('NPC 清白魂', () => {
  it('每人都有清白魂记录', () => {
    for (const key of Object.keys(R8D2388)) {
      const v = r8d2388Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2388Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2388)[0]
    const v = r8d2388Of(key)!
    v.text = '污染'
    expect(r8d2388Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2388Of(bad)).toBeNull()
      expect(r8d2388Line(bad)).toBe('')
      expect(r8d2388Level(bad)).toBe(0)
      expect(isR8D2388(bad)).toBe(false)
    }
  })

  it('r8d2388Ids 与表键一致', () => {
    expect(r8d2388Ids()).toEqual(Object.keys(R8D2388))
  })

  it('r8d2388Level / isR8D2388 一致', () => {
    for (const key of Object.keys(R8D2388)) expect(r8d2388Level(key)).toBe(r8d2388Of(key)!.level)
    const hit = Object.keys(R8D2388).find((k) => r8d2388Level(k) >= 3)!
    expect(isR8D2388(hit)).toBe(true)
    expect(isR8D2388('nope')).toBe(false)
  })

  it('r8d2388Line 含文字', () => {
    const key = Object.keys(R8D2388)[0]
    expect(r8d2388Line(key)).toContain(r8d2388Of(key)!.text)
  })
})
