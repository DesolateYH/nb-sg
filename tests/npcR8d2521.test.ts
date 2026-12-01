import { describe, it, expect } from 'vitest'
import { R8D2521, r8d2521Of, r8d2521Line, r8d2521Level, isR8D2521, r8d2521Ids } from '../shared/social/npcR8d2521'

describe('NPC 认真锐', () => {
  it('每人都有认真锐记录', () => {
    for (const key of Object.keys(R8D2521)) {
      const v = r8d2521Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2521Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2521)[0]
    const v = r8d2521Of(key)!
    v.text = '污染'
    expect(r8d2521Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2521Of(bad)).toBeNull()
      expect(r8d2521Line(bad)).toBe('')
      expect(r8d2521Level(bad)).toBe(0)
      expect(isR8D2521(bad)).toBe(false)
    }
  })

  it('r8d2521Ids 与表键一致', () => {
    expect(r8d2521Ids()).toEqual(Object.keys(R8D2521))
  })

  it('r8d2521Level / isR8D2521 一致', () => {
    for (const key of Object.keys(R8D2521)) expect(r8d2521Level(key)).toBe(r8d2521Of(key)!.level)
    const hit = Object.keys(R8D2521).find((k) => r8d2521Level(k) >= 1)!
    expect(isR8D2521(hit)).toBe(true)
    expect(isR8D2521('nope')).toBe(false)
  })

  it('r8d2521Line 含文字', () => {
    const key = Object.keys(R8D2521)[0]
    expect(r8d2521Line(key)).toContain(r8d2521Of(key)!.text)
  })
})
