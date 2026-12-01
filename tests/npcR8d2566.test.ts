import { describe, it, expect } from 'vitest'
import { R8D2566, r8d2566Of, r8d2566Line, r8d2566Level, isR8D2566, r8d2566Ids } from '../shared/social/npcR8d2566'

describe('NPC 自强锐', () => {
  it('每人都有自强锐记录', () => {
    for (const key of Object.keys(R8D2566)) {
      const v = r8d2566Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2566Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2566)[0]
    const v = r8d2566Of(key)!
    v.text = '污染'
    expect(r8d2566Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2566Of(bad)).toBeNull()
      expect(r8d2566Line(bad)).toBe('')
      expect(r8d2566Level(bad)).toBe(0)
      expect(isR8D2566(bad)).toBe(false)
    }
  })

  it('r8d2566Ids 与表键一致', () => {
    expect(r8d2566Ids()).toEqual(Object.keys(R8D2566))
  })

  it('r8d2566Level / isR8D2566 一致', () => {
    for (const key of Object.keys(R8D2566)) expect(r8d2566Level(key)).toBe(r8d2566Of(key)!.level)
    const hit = Object.keys(R8D2566).find((k) => r8d2566Level(k) >= 1)!
    expect(isR8D2566(hit)).toBe(true)
    expect(isR8D2566('nope')).toBe(false)
  })

  it('r8d2566Line 含文字', () => {
    const key = Object.keys(R8D2566)[0]
    expect(r8d2566Line(key)).toContain(r8d2566Of(key)!.text)
  })
})
