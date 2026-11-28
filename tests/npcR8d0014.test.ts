import { describe, it, expect } from 'vitest'
import { R8D0014, r8d0014Of, r8d0014Line, r8d0014Level, isR8D0014, r8d0014Ids } from '../shared/social/npcR8d0014'

describe('NPC 决绝度', () => {
  it('每人都有决绝度记录', () => {
    for (const key of Object.keys(R8D0014)) {
      const v = r8d0014Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0014Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0014)[0]
    const v = r8d0014Of(key)!
    v.text = '污染'
    expect(r8d0014Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0014Of(bad)).toBeNull()
      expect(r8d0014Line(bad)).toBe('')
      expect(r8d0014Level(bad)).toBe(0)
      expect(isR8D0014(bad)).toBe(false)
    }
  })

  it('r8d0014Ids 与表键一致', () => {
    expect(r8d0014Ids()).toEqual(Object.keys(R8D0014))
  })

  it('r8d0014Level / isR8D0014 一致', () => {
    for (const key of Object.keys(R8D0014)) expect(r8d0014Level(key)).toBe(r8d0014Of(key)!.level)
    const hit = Object.keys(R8D0014).find((k) => r8d0014Level(k) >= 4)!
    expect(isR8D0014(hit)).toBe(true)
    expect(isR8D0014('nope')).toBe(false)
  })

  it('r8d0014Line 含文字', () => {
    const key = Object.keys(R8D0014)[0]
    expect(r8d0014Line(key)).toContain(r8d0014Of(key)!.text)
  })
})
