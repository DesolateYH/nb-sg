import { describe, it, expect } from 'vitest'
import { R8D2922, r8d2922Of, r8d2922Line, r8d2922Level, isR8D2922, r8d2922Ids } from '../shared/social/npcR8d2922'

describe('NPC 严谨穆', () => {
  it('每人都有严谨穆记录', () => {
    for (const key of Object.keys(R8D2922)) {
      const v = r8d2922Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2922Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2922)[0]
    const v = r8d2922Of(key)!
    v.text = '污染'
    expect(r8d2922Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2922Of(bad)).toBeNull()
      expect(r8d2922Line(bad)).toBe('')
      expect(r8d2922Level(bad)).toBe(0)
      expect(isR8D2922(bad)).toBe(false)
    }
  })

  it('r8d2922Ids 与表键一致', () => {
    expect(r8d2922Ids()).toEqual(Object.keys(R8D2922))
  })

  it('r8d2922Level / isR8D2922 一致', () => {
    for (const key of Object.keys(R8D2922)) expect(r8d2922Level(key)).toBe(r8d2922Of(key)!.level)
    const hit = Object.keys(R8D2922).find((k) => r8d2922Level(k) >= 2)!
    expect(isR8D2922(hit)).toBe(true)
    expect(isR8D2922('nope')).toBe(false)
  })

  it('r8d2922Line 含文字', () => {
    const key = Object.keys(R8D2922)[0]
    expect(r8d2922Line(key)).toContain(r8d2922Of(key)!.text)
  })
})
