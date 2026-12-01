import { describe, it, expect } from 'vitest'
import { R8D2851, r8d2851Of, r8d2851Line, r8d2851Level, isR8D2851, r8d2851Ids } from '../shared/social/npcR8d2851'

describe('NPC 正直肃', () => {
  it('每人都有正直肃记录', () => {
    for (const key of Object.keys(R8D2851)) {
      const v = r8d2851Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2851Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2851)[0]
    const v = r8d2851Of(key)!
    v.text = '污染'
    expect(r8d2851Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2851Of(bad)).toBeNull()
      expect(r8d2851Line(bad)).toBe('')
      expect(r8d2851Level(bad)).toBe(0)
      expect(isR8D2851(bad)).toBe(false)
    }
  })

  it('r8d2851Ids 与表键一致', () => {
    expect(r8d2851Ids()).toEqual(Object.keys(R8D2851))
  })

  it('r8d2851Level / isR8D2851 一致', () => {
    for (const key of Object.keys(R8D2851)) expect(r8d2851Level(key)).toBe(r8d2851Of(key)!.level)
    const hit = Object.keys(R8D2851).find((k) => r8d2851Level(k) >= 1)!
    expect(isR8D2851(hit)).toBe(true)
    expect(isR8D2851('nope')).toBe(false)
  })

  it('r8d2851Line 含文字', () => {
    const key = Object.keys(R8D2851)[0]
    expect(r8d2851Line(key)).toContain(r8d2851Of(key)!.text)
  })
})
