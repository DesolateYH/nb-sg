import { describe, it, expect } from 'vitest'
import { R8D1868, r8d1868Of, r8d1868Line, r8d1868Level, isR8D1868, r8d1868Ids } from '../shared/social/npcR8d1868'

describe('NPC 勇猛格', () => {
  it('每人都有勇猛格记录', () => {
    for (const key of Object.keys(R8D1868)) {
      const v = r8d1868Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1868Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1868)[0]
    const v = r8d1868Of(key)!
    v.text = '污染'
    expect(r8d1868Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1868Of(bad)).toBeNull()
      expect(r8d1868Line(bad)).toBe('')
      expect(r8d1868Level(bad)).toBe(0)
      expect(isR8D1868(bad)).toBe(false)
    }
  })

  it('r8d1868Ids 与表键一致', () => {
    expect(r8d1868Ids()).toEqual(Object.keys(R8D1868))
  })

  it('r8d1868Level / isR8D1868 一致', () => {
    for (const key of Object.keys(R8D1868)) expect(r8d1868Level(key)).toBe(r8d1868Of(key)!.level)
    const hit = Object.keys(R8D1868).find((k) => r8d1868Level(k) >= 3)!
    expect(isR8D1868(hit)).toBe(true)
    expect(isR8D1868('nope')).toBe(false)
  })

  it('r8d1868Line 含文字', () => {
    const key = Object.keys(R8D1868)[0]
    expect(r8d1868Line(key)).toContain(r8d1868Of(key)!.text)
  })
})
