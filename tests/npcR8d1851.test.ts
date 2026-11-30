import { describe, it, expect } from 'vitest'
import { R8D1851, r8d1851Of, r8d1851Line, r8d1851Level, isR8D1851, r8d1851Ids } from '../shared/social/npcR8d1851'

describe('NPC 正直格', () => {
  it('每人都有正直格记录', () => {
    for (const key of Object.keys(R8D1851)) {
      const v = r8d1851Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1851Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1851)[0]
    const v = r8d1851Of(key)!
    v.text = '污染'
    expect(r8d1851Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1851Of(bad)).toBeNull()
      expect(r8d1851Line(bad)).toBe('')
      expect(r8d1851Level(bad)).toBe(0)
      expect(isR8D1851(bad)).toBe(false)
    }
  })

  it('r8d1851Ids 与表键一致', () => {
    expect(r8d1851Ids()).toEqual(Object.keys(R8D1851))
  })

  it('r8d1851Level / isR8D1851 一致', () => {
    for (const key of Object.keys(R8D1851)) expect(r8d1851Level(key)).toBe(r8d1851Of(key)!.level)
    const hit = Object.keys(R8D1851).find((k) => r8d1851Level(k) >= 1)!
    expect(isR8D1851(hit)).toBe(true)
    expect(isR8D1851('nope')).toBe(false)
  })

  it('r8d1851Line 含文字', () => {
    const key = Object.keys(R8D1851)[0]
    expect(r8d1851Line(key)).toContain(r8d1851Of(key)!.text)
  })
})
