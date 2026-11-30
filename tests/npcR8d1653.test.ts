import { describe, it, expect } from 'vitest'
import { R8D1653, r8d1653Of, r8d1653Line, r8d1653Level, isR8D1653, r8d1653Ids } from '../shared/social/npcR8d1653'

describe('NPC 刚直识', () => {
  it('每人都有刚直识记录', () => {
    for (const key of Object.keys(R8D1653)) {
      const v = r8d1653Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1653Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1653)[0]
    const v = r8d1653Of(key)!
    v.text = '污染'
    expect(r8d1653Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1653Of(bad)).toBeNull()
      expect(r8d1653Line(bad)).toBe('')
      expect(r8d1653Level(bad)).toBe(0)
      expect(isR8D1653(bad)).toBe(false)
    }
  })

  it('r8d1653Ids 与表键一致', () => {
    expect(r8d1653Ids()).toEqual(Object.keys(R8D1653))
  })

  it('r8d1653Level / isR8D1653 一致', () => {
    for (const key of Object.keys(R8D1653)) expect(r8d1653Level(key)).toBe(r8d1653Of(key)!.level)
    const hit = Object.keys(R8D1653).find((k) => r8d1653Level(k) >= 3)!
    expect(isR8D1653(hit)).toBe(true)
    expect(isR8D1653('nope')).toBe(false)
  })

  it('r8d1653Line 含文字', () => {
    const key = Object.keys(R8D1653)[0]
    expect(r8d1653Line(key)).toContain(r8d1653Of(key)!.text)
  })
})
