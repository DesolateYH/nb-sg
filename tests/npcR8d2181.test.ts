import { describe, it, expect } from 'vitest'
import { R8D2181, r8d2181Of, r8d2181Line, r8d2181Level, isR8D2181, r8d2181Ids } from '../shared/social/npcR8d2181'

describe('NPC 体贴姿', () => {
  it('每人都有体贴姿记录', () => {
    for (const key of Object.keys(R8D2181)) {
      const v = r8d2181Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2181Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2181)[0]
    const v = r8d2181Of(key)!
    v.text = '污染'
    expect(r8d2181Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2181Of(bad)).toBeNull()
      expect(r8d2181Line(bad)).toBe('')
      expect(r8d2181Level(bad)).toBe(0)
      expect(isR8D2181(bad)).toBe(false)
    }
  })

  it('r8d2181Ids 与表键一致', () => {
    expect(r8d2181Ids()).toEqual(Object.keys(R8D2181))
  })

  it('r8d2181Level / isR8D2181 一致', () => {
    for (const key of Object.keys(R8D2181)) expect(r8d2181Level(key)).toBe(r8d2181Of(key)!.level)
    const hit = Object.keys(R8D2181).find((k) => r8d2181Level(k) >= 1)!
    expect(isR8D2181(hit)).toBe(true)
    expect(isR8D2181('nope')).toBe(false)
  })

  it('r8d2181Line 含文字', () => {
    const key = Object.keys(R8D2181)[0]
    expect(r8d2181Line(key)).toContain(r8d2181Of(key)!.text)
  })
})
