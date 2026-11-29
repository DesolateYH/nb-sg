import { describe, it, expect } from 'vitest'
import { R8D0922, r8d0922Of, r8d0922Line, r8d0922Level, isR8D0922, r8d0922Ids } from '../shared/social/npcR8d0922'

describe('NPC 严谨锋', () => {
  it('每人都有严谨锋记录', () => {
    for (const key of Object.keys(R8D0922)) {
      const v = r8d0922Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0922Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0922)[0]
    const v = r8d0922Of(key)!
    v.text = '污染'
    expect(r8d0922Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0922Of(bad)).toBeNull()
      expect(r8d0922Line(bad)).toBe('')
      expect(r8d0922Level(bad)).toBe(0)
      expect(isR8D0922(bad)).toBe(false)
    }
  })

  it('r8d0922Ids 与表键一致', () => {
    expect(r8d0922Ids()).toEqual(Object.keys(R8D0922))
  })

  it('r8d0922Level / isR8D0922 一致', () => {
    for (const key of Object.keys(R8D0922)) expect(r8d0922Level(key)).toBe(r8d0922Of(key)!.level)
    const hit = Object.keys(R8D0922).find((k) => r8d0922Level(k) >= 2)!
    expect(isR8D0922(hit)).toBe(true)
    expect(isR8D0922('nope')).toBe(false)
  })

  it('r8d0922Line 含文字', () => {
    const key = Object.keys(R8D0922)[0]
    expect(r8d0922Line(key)).toContain(r8d0922Of(key)!.text)
  })
})
