import { describe, it, expect } from 'vitest'
import { R8D0651, r8d0651Of, r8d0651Line, r8d0651Level, isR8D0651, r8d0651Ids } from '../shared/social/npcR8d0651'

describe('NPC 正直韵', () => {
  it('每人都有正直韵记录', () => {
    for (const key of Object.keys(R8D0651)) {
      const v = r8d0651Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0651Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0651)[0]
    const v = r8d0651Of(key)!
    v.text = '污染'
    expect(r8d0651Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0651Of(bad)).toBeNull()
      expect(r8d0651Line(bad)).toBe('')
      expect(r8d0651Level(bad)).toBe(0)
      expect(isR8D0651(bad)).toBe(false)
    }
  })

  it('r8d0651Ids 与表键一致', () => {
    expect(r8d0651Ids()).toEqual(Object.keys(R8D0651))
  })

  it('r8d0651Level / isR8D0651 一致', () => {
    for (const key of Object.keys(R8D0651)) expect(r8d0651Level(key)).toBe(r8d0651Of(key)!.level)
    const hit = Object.keys(R8D0651).find((k) => r8d0651Level(k) >= 1)!
    expect(isR8D0651(hit)).toBe(true)
    expect(isR8D0651('nope')).toBe(false)
  })

  it('r8d0651Line 含文字', () => {
    const key = Object.keys(R8D0651)[0]
    expect(r8d0651Line(key)).toContain(r8d0651Of(key)!.text)
  })
})
