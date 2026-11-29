import { describe, it, expect } from 'vitest'
import { R8D0653, r8d0653Of, r8d0653Line, r8d0653Level, isR8D0653, r8d0653Ids } from '../shared/social/npcR8d0653'

describe('NPC 刚直韵', () => {
  it('每人都有刚直韵记录', () => {
    for (const key of Object.keys(R8D0653)) {
      const v = r8d0653Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0653Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0653)[0]
    const v = r8d0653Of(key)!
    v.text = '污染'
    expect(r8d0653Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0653Of(bad)).toBeNull()
      expect(r8d0653Line(bad)).toBe('')
      expect(r8d0653Level(bad)).toBe(0)
      expect(isR8D0653(bad)).toBe(false)
    }
  })

  it('r8d0653Ids 与表键一致', () => {
    expect(r8d0653Ids()).toEqual(Object.keys(R8D0653))
  })

  it('r8d0653Level / isR8D0653 一致', () => {
    for (const key of Object.keys(R8D0653)) expect(r8d0653Level(key)).toBe(r8d0653Of(key)!.level)
    const hit = Object.keys(R8D0653).find((k) => r8d0653Level(k) >= 3)!
    expect(isR8D0653(hit)).toBe(true)
    expect(isR8D0653('nope')).toBe(false)
  })

  it('r8d0653Line 含文字', () => {
    const key = Object.keys(R8D0653)[0]
    expect(r8d0653Line(key)).toContain(r8d0653Of(key)!.text)
  })
})
