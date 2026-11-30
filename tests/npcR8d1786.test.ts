import { describe, it, expect } from 'vitest'
import { R8D1786, r8d1786Of, r8d1786Line, r8d1786Level, isR8D1786, r8d1786Ids } from '../shared/social/npcR8d1786'

describe('NPC 节约品', () => {
  it('每人都有节约品记录', () => {
    for (const key of Object.keys(R8D1786)) {
      const v = r8d1786Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1786Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1786)[0]
    const v = r8d1786Of(key)!
    v.text = '污染'
    expect(r8d1786Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1786Of(bad)).toBeNull()
      expect(r8d1786Line(bad)).toBe('')
      expect(r8d1786Level(bad)).toBe(0)
      expect(isR8D1786(bad)).toBe(false)
    }
  })

  it('r8d1786Ids 与表键一致', () => {
    expect(r8d1786Ids()).toEqual(Object.keys(R8D1786))
  })

  it('r8d1786Level / isR8D1786 一致', () => {
    for (const key of Object.keys(R8D1786)) expect(r8d1786Level(key)).toBe(r8d1786Of(key)!.level)
    const hit = Object.keys(R8D1786).find((k) => r8d1786Level(k) >= 1)!
    expect(isR8D1786(hit)).toBe(true)
    expect(isR8D1786('nope')).toBe(false)
  })

  it('r8d1786Line 含文字', () => {
    const key = Object.keys(R8D1786)[0]
    expect(r8d1786Line(key)).toContain(r8d1786Of(key)!.text)
  })
})
