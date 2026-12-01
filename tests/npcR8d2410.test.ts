import { describe, it, expect } from 'vitest'
import { R8D2410, r8d2410Of, r8d2410Line, r8d2410Level, isR8D2410, r8d2410Ids } from '../shared/social/npcR8d2410'

describe('NPC 冷静魄', () => {
  it('每人都有冷静魄记录', () => {
    for (const key of Object.keys(R8D2410)) {
      const v = r8d2410Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2410Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2410)[0]
    const v = r8d2410Of(key)!
    v.text = '污染'
    expect(r8d2410Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2410Of(bad)).toBeNull()
      expect(r8d2410Line(bad)).toBe('')
      expect(r8d2410Level(bad)).toBe(0)
      expect(isR8D2410(bad)).toBe(false)
    }
  })

  it('r8d2410Ids 与表键一致', () => {
    expect(r8d2410Ids()).toEqual(Object.keys(R8D2410))
  })

  it('r8d2410Level / isR8D2410 一致', () => {
    for (const key of Object.keys(R8D2410)) expect(r8d2410Level(key)).toBe(r8d2410Of(key)!.level)
    const hit = Object.keys(R8D2410).find((k) => r8d2410Level(k) >= 5)!
    expect(isR8D2410(hit)).toBe(true)
    expect(isR8D2410('nope')).toBe(false)
  })

  it('r8d2410Line 含文字', () => {
    const key = Object.keys(R8D2410)[0]
    expect(r8d2410Line(key)).toContain(r8d2410Of(key)!.text)
  })
})
