import { describe, it, expect } from 'vitest'
import { R8D0851, r8d0851Of, r8d0851Line, r8d0851Level, isR8D0851, r8d0851Ids } from '../shared/social/npcR8d0851'

describe('NPC 正直胆', () => {
  it('每人都有正直胆记录', () => {
    for (const key of Object.keys(R8D0851)) {
      const v = r8d0851Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0851Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0851)[0]
    const v = r8d0851Of(key)!
    v.text = '污染'
    expect(r8d0851Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0851Of(bad)).toBeNull()
      expect(r8d0851Line(bad)).toBe('')
      expect(r8d0851Level(bad)).toBe(0)
      expect(isR8D0851(bad)).toBe(false)
    }
  })

  it('r8d0851Ids 与表键一致', () => {
    expect(r8d0851Ids()).toEqual(Object.keys(R8D0851))
  })

  it('r8d0851Level / isR8D0851 一致', () => {
    for (const key of Object.keys(R8D0851)) expect(r8d0851Level(key)).toBe(r8d0851Of(key)!.level)
    const hit = Object.keys(R8D0851).find((k) => r8d0851Level(k) >= 1)!
    expect(isR8D0851(hit)).toBe(true)
    expect(isR8D0851('nope')).toBe(false)
  })

  it('r8d0851Line 含文字', () => {
    const key = Object.keys(R8D0851)[0]
    expect(r8d0851Line(key)).toContain(r8d0851Of(key)!.text)
  })
})
