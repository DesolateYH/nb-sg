import { describe, it, expect } from 'vitest'
import { R8D0410, r8d0410Of, r8d0410Line, r8d0410Level, isR8D0410, r8d0410Ids } from '../shared/social/npcR8d0410'

describe('NPC 冷静气', () => {
  it('每人都有冷静气记录', () => {
    for (const key of Object.keys(R8D0410)) {
      const v = r8d0410Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0410Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0410)[0]
    const v = r8d0410Of(key)!
    v.text = '污染'
    expect(r8d0410Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0410Of(bad)).toBeNull()
      expect(r8d0410Line(bad)).toBe('')
      expect(r8d0410Level(bad)).toBe(0)
      expect(isR8D0410(bad)).toBe(false)
    }
  })

  it('r8d0410Ids 与表键一致', () => {
    expect(r8d0410Ids()).toEqual(Object.keys(R8D0410))
  })

  it('r8d0410Level / isR8D0410 一致', () => {
    for (const key of Object.keys(R8D0410)) expect(r8d0410Level(key)).toBe(r8d0410Of(key)!.level)
    const hit = Object.keys(R8D0410).find((k) => r8d0410Level(k) >= 5)!
    expect(isR8D0410(hit)).toBe(true)
    expect(isR8D0410('nope')).toBe(false)
  })

  it('r8d0410Line 含文字', () => {
    const key = Object.keys(R8D0410)[0]
    expect(r8d0410Line(key)).toContain(r8d0410Of(key)!.text)
  })
})
