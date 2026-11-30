import { describe, it, expect } from 'vitest'
import { R8D1410, r8d1410Of, r8d1410Line, r8d1410Level, isR8D1410, r8d1410Ids } from '../shared/social/npcR8d1410'

describe('NPC 冷静思', () => {
  it('每人都有冷静思记录', () => {
    for (const key of Object.keys(R8D1410)) {
      const v = r8d1410Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1410Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1410)[0]
    const v = r8d1410Of(key)!
    v.text = '污染'
    expect(r8d1410Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1410Of(bad)).toBeNull()
      expect(r8d1410Line(bad)).toBe('')
      expect(r8d1410Level(bad)).toBe(0)
      expect(isR8D1410(bad)).toBe(false)
    }
  })

  it('r8d1410Ids 与表键一致', () => {
    expect(r8d1410Ids()).toEqual(Object.keys(R8D1410))
  })

  it('r8d1410Level / isR8D1410 一致', () => {
    for (const key of Object.keys(R8D1410)) expect(r8d1410Level(key)).toBe(r8d1410Of(key)!.level)
    const hit = Object.keys(R8D1410).find((k) => r8d1410Level(k) >= 5)!
    expect(isR8D1410(hit)).toBe(true)
    expect(isR8D1410('nope')).toBe(false)
  })

  it('r8d1410Line 含文字', () => {
    const key = Object.keys(R8D1410)[0]
    expect(r8d1410Line(key)).toContain(r8d1410Of(key)!.text)
  })
})
