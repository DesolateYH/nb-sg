import { describe, it, expect } from 'vitest'
import { R8D0111, r8d0111Of, r8d0111Line, r8d0111Level, isR8D0111, r8d0111Ids } from '../shared/social/npcR8d0111'

describe('NPC 从容感', () => {
  it('每人都有从容感记录', () => {
    for (const key of Object.keys(R8D0111)) {
      const v = r8d0111Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0111Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0111)[0]
    const v = r8d0111Of(key)!
    v.text = '污染'
    expect(r8d0111Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0111Of(bad)).toBeNull()
      expect(r8d0111Line(bad)).toBe('')
      expect(r8d0111Level(bad)).toBe(0)
      expect(isR8D0111(bad)).toBe(false)
    }
  })

  it('r8d0111Ids 与表键一致', () => {
    expect(r8d0111Ids()).toEqual(Object.keys(R8D0111))
  })

  it('r8d0111Level / isR8D0111 一致', () => {
    for (const key of Object.keys(R8D0111)) expect(r8d0111Level(key)).toBe(r8d0111Of(key)!.level)
    const hit = Object.keys(R8D0111).find((k) => r8d0111Level(k) >= 1)!
    expect(isR8D0111(hit)).toBe(true)
    expect(isR8D0111('nope')).toBe(false)
  })

  it('r8d0111Line 含文字', () => {
    const key = Object.keys(R8D0111)[0]
    expect(r8d0111Line(key)).toContain(r8d0111Of(key)!.text)
  })
})
