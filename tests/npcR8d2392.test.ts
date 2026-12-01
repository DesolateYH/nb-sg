import { describe, it, expect } from 'vitest'
import { R8D2392, r8d2392Of, r8d2392Line, r8d2392Level, isR8D2392, r8d2392Ids } from '../shared/social/npcR8d2392'

describe('NPC 担当魂', () => {
  it('每人都有担当魂记录', () => {
    for (const key of Object.keys(R8D2392)) {
      const v = r8d2392Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2392Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2392)[0]
    const v = r8d2392Of(key)!
    v.text = '污染'
    expect(r8d2392Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2392Of(bad)).toBeNull()
      expect(r8d2392Line(bad)).toBe('')
      expect(r8d2392Level(bad)).toBe(0)
      expect(isR8D2392(bad)).toBe(false)
    }
  })

  it('r8d2392Ids 与表键一致', () => {
    expect(r8d2392Ids()).toEqual(Object.keys(R8D2392))
  })

  it('r8d2392Level / isR8D2392 一致', () => {
    for (const key of Object.keys(R8D2392)) expect(r8d2392Level(key)).toBe(r8d2392Of(key)!.level)
    const hit = Object.keys(R8D2392).find((k) => r8d2392Level(k) >= 2)!
    expect(isR8D2392(hit)).toBe(true)
    expect(isR8D2392('nope')).toBe(false)
  })

  it('r8d2392Line 含文字', () => {
    const key = Object.keys(R8D2392)[0]
    expect(r8d2392Line(key)).toContain(r8d2392Of(key)!.text)
  })
})
