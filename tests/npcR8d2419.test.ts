import { describe, it, expect } from 'vitest'
import { R8D2419, r8d2419Of, r8d2419Line, r8d2419Level, isR8D2419, r8d2419Ids } from '../shared/social/npcR8d2419'

describe('NPC 勤快魄', () => {
  it('每人都有勤快魄记录', () => {
    for (const key of Object.keys(R8D2419)) {
      const v = r8d2419Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2419Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2419)[0]
    const v = r8d2419Of(key)!
    v.text = '污染'
    expect(r8d2419Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2419Of(bad)).toBeNull()
      expect(r8d2419Line(bad)).toBe('')
      expect(r8d2419Level(bad)).toBe(0)
      expect(isR8D2419(bad)).toBe(false)
    }
  })

  it('r8d2419Ids 与表键一致', () => {
    expect(r8d2419Ids()).toEqual(Object.keys(R8D2419))
  })

  it('r8d2419Level / isR8D2419 一致', () => {
    for (const key of Object.keys(R8D2419)) expect(r8d2419Level(key)).toBe(r8d2419Of(key)!.level)
    const hit = Object.keys(R8D2419).find((k) => r8d2419Level(k) >= 4)!
    expect(isR8D2419(hit)).toBe(true)
    expect(isR8D2419('nope')).toBe(false)
  })

  it('r8d2419Line 含文字', () => {
    const key = Object.keys(R8D2419)[0]
    expect(r8d2419Line(key)).toContain(r8d2419Of(key)!.text)
  })
})
