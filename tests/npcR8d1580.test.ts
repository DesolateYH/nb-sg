import { describe, it, expect } from 'vitest'
import { R8D1580, r8d1580Of, r8d1580Line, r8d1580Level, isR8D1580, r8d1580Ids } from '../shared/social/npcR8d1580'

describe('NPC 温柔见', () => {
  it('每人都有温柔见记录', () => {
    for (const key of Object.keys(R8D1580)) {
      const v = r8d1580Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1580Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1580)[0]
    const v = r8d1580Of(key)!
    v.text = '污染'
    expect(r8d1580Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1580Of(bad)).toBeNull()
      expect(r8d1580Line(bad)).toBe('')
      expect(r8d1580Level(bad)).toBe(0)
      expect(isR8D1580(bad)).toBe(false)
    }
  })

  it('r8d1580Ids 与表键一致', () => {
    expect(r8d1580Ids()).toEqual(Object.keys(R8D1580))
  })

  it('r8d1580Level / isR8D1580 一致', () => {
    for (const key of Object.keys(R8D1580)) expect(r8d1580Level(key)).toBe(r8d1580Of(key)!.level)
    const hit = Object.keys(R8D1580).find((k) => r8d1580Level(k) >= 5)!
    expect(isR8D1580(hit)).toBe(true)
    expect(isR8D1580('nope')).toBe(false)
  })

  it('r8d1580Line 含文字', () => {
    const key = Object.keys(R8D1580)[0]
    expect(r8d1580Line(key)).toContain(r8d1580Of(key)!.text)
  })
})
