import { describe, it, expect } from 'vitest'
import { R8D1651, r8d1651Of, r8d1651Line, r8d1651Level, isR8D1651, r8d1651Ids } from '../shared/social/npcR8d1651'

describe('NPC 正直识', () => {
  it('每人都有正直识记录', () => {
    for (const key of Object.keys(R8D1651)) {
      const v = r8d1651Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1651Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1651)[0]
    const v = r8d1651Of(key)!
    v.text = '污染'
    expect(r8d1651Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1651Of(bad)).toBeNull()
      expect(r8d1651Line(bad)).toBe('')
      expect(r8d1651Level(bad)).toBe(0)
      expect(isR8D1651(bad)).toBe(false)
    }
  })

  it('r8d1651Ids 与表键一致', () => {
    expect(r8d1651Ids()).toEqual(Object.keys(R8D1651))
  })

  it('r8d1651Level / isR8D1651 一致', () => {
    for (const key of Object.keys(R8D1651)) expect(r8d1651Level(key)).toBe(r8d1651Of(key)!.level)
    const hit = Object.keys(R8D1651).find((k) => r8d1651Level(k) >= 1)!
    expect(isR8D1651(hit)).toBe(true)
    expect(isR8D1651('nope')).toBe(false)
  })

  it('r8d1651Line 含文字', () => {
    const key = Object.keys(R8D1651)[0]
    expect(r8d1651Line(key)).toContain(r8d1651Of(key)!.text)
  })
})
