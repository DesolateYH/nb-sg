import { describe, it, expect } from 'vitest'
import { R8D2715, r8d2715Of, r8d2715Line, r8d2715Level, isR8D2715, r8d2715Ids } from '../shared/social/npcR8d2715'

describe('NPC 刚强朗', () => {
  it('每人都有刚强朗记录', () => {
    for (const key of Object.keys(R8D2715)) {
      const v = r8d2715Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2715Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2715)[0]
    const v = r8d2715Of(key)!
    v.text = '污染'
    expect(r8d2715Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2715Of(bad)).toBeNull()
      expect(r8d2715Line(bad)).toBe('')
      expect(r8d2715Level(bad)).toBe(0)
      expect(isR8D2715(bad)).toBe(false)
    }
  })

  it('r8d2715Ids 与表键一致', () => {
    expect(r8d2715Ids()).toEqual(Object.keys(R8D2715))
  })

  it('r8d2715Level / isR8D2715 一致', () => {
    for (const key of Object.keys(R8D2715)) expect(r8d2715Level(key)).toBe(r8d2715Of(key)!.level)
    const hit = Object.keys(R8D2715).find((k) => r8d2715Level(k) >= 5)!
    expect(isR8D2715(hit)).toBe(true)
    expect(isR8D2715('nope')).toBe(false)
  })

  it('r8d2715Line 含文字', () => {
    const key = Object.keys(R8D2715)[0]
    expect(r8d2715Line(key)).toContain(r8d2715Of(key)!.text)
  })
})
