import { describe, it, expect } from 'vitest'
import { R8D2651, r8d2651Of, r8d2651Line, r8d2651Level, isR8D2651, r8d2651Ids } from '../shared/social/npcR8d2651'

describe('NPC 正直韧', () => {
  it('每人都有正直韧记录', () => {
    for (const key of Object.keys(R8D2651)) {
      const v = r8d2651Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2651Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2651)[0]
    const v = r8d2651Of(key)!
    v.text = '污染'
    expect(r8d2651Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2651Of(bad)).toBeNull()
      expect(r8d2651Line(bad)).toBe('')
      expect(r8d2651Level(bad)).toBe(0)
      expect(isR8D2651(bad)).toBe(false)
    }
  })

  it('r8d2651Ids 与表键一致', () => {
    expect(r8d2651Ids()).toEqual(Object.keys(R8D2651))
  })

  it('r8d2651Level / isR8D2651 一致', () => {
    for (const key of Object.keys(R8D2651)) expect(r8d2651Level(key)).toBe(r8d2651Of(key)!.level)
    const hit = Object.keys(R8D2651).find((k) => r8d2651Level(k) >= 1)!
    expect(isR8D2651(hit)).toBe(true)
    expect(isR8D2651('nope')).toBe(false)
  })

  it('r8d2651Line 含文字', () => {
    const key = Object.keys(R8D2651)[0]
    expect(r8d2651Line(key)).toContain(r8d2651Of(key)!.text)
  })
})
