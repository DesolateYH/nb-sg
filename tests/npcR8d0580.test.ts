import { describe, it, expect } from 'vitest'
import { R8D0580, r8d0580Of, r8d0580Line, r8d0580Level, isR8D0580, r8d0580Ids } from '../shared/social/npcR8d0580'

describe('NPC 温柔神', () => {
  it('每人都有温柔神记录', () => {
    for (const key of Object.keys(R8D0580)) {
      const v = r8d0580Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0580Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0580)[0]
    const v = r8d0580Of(key)!
    v.text = '污染'
    expect(r8d0580Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0580Of(bad)).toBeNull()
      expect(r8d0580Line(bad)).toBe('')
      expect(r8d0580Level(bad)).toBe(0)
      expect(isR8D0580(bad)).toBe(false)
    }
  })

  it('r8d0580Ids 与表键一致', () => {
    expect(r8d0580Ids()).toEqual(Object.keys(R8D0580))
  })

  it('r8d0580Level / isR8D0580 一致', () => {
    for (const key of Object.keys(R8D0580)) expect(r8d0580Level(key)).toBe(r8d0580Of(key)!.level)
    const hit = Object.keys(R8D0580).find((k) => r8d0580Level(k) >= 5)!
    expect(isR8D0580(hit)).toBe(true)
    expect(isR8D0580('nope')).toBe(false)
  })

  it('r8d0580Line 含文字', () => {
    const key = Object.keys(R8D0580)[0]
    expect(r8d0580Line(key)).toContain(r8d0580Of(key)!.text)
  })
})
