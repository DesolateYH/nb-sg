import { describe, it, expect } from 'vitest'
import { R8D1330, r8d1330Of, r8d1330Line, r8d1330Level, isR8D1330, r8d1330Ids } from '../shared/social/npcR8d1330'

describe('NPC 诚恳念', () => {
  it('每人都有诚恳念记录', () => {
    for (const key of Object.keys(R8D1330)) {
      const v = r8d1330Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1330Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1330)[0]
    const v = r8d1330Of(key)!
    v.text = '污染'
    expect(r8d1330Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1330Of(bad)).toBeNull()
      expect(r8d1330Line(bad)).toBe('')
      expect(r8d1330Level(bad)).toBe(0)
      expect(isR8D1330(bad)).toBe(false)
    }
  })

  it('r8d1330Ids 与表键一致', () => {
    expect(r8d1330Ids()).toEqual(Object.keys(R8D1330))
  })

  it('r8d1330Level / isR8D1330 一致', () => {
    for (const key of Object.keys(R8D1330)) expect(r8d1330Level(key)).toBe(r8d1330Of(key)!.level)
    const hit = Object.keys(R8D1330).find((k) => r8d1330Level(k) >= 5)!
    expect(isR8D1330(hit)).toBe(true)
    expect(isR8D1330('nope')).toBe(false)
  })

  it('r8d1330Line 含文字', () => {
    const key = Object.keys(R8D1330)[0]
    expect(r8d1330Line(key)).toContain(r8d1330Of(key)!.text)
  })
})
