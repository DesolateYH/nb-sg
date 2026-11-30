import { describe, it, expect } from 'vitest'
import { R8D1181, r8d1181Of, r8d1181Line, r8d1181Level, isR8D1181, r8d1181Ids } from '../shared/social/npcR8d1181'

describe('NPC 体贴情', () => {
  it('每人都有体贴情记录', () => {
    for (const key of Object.keys(R8D1181)) {
      const v = r8d1181Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1181Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1181)[0]
    const v = r8d1181Of(key)!
    v.text = '污染'
    expect(r8d1181Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1181Of(bad)).toBeNull()
      expect(r8d1181Line(bad)).toBe('')
      expect(r8d1181Level(bad)).toBe(0)
      expect(isR8D1181(bad)).toBe(false)
    }
  })

  it('r8d1181Ids 与表键一致', () => {
    expect(r8d1181Ids()).toEqual(Object.keys(R8D1181))
  })

  it('r8d1181Level / isR8D1181 一致', () => {
    for (const key of Object.keys(R8D1181)) expect(r8d1181Level(key)).toBe(r8d1181Of(key)!.level)
    const hit = Object.keys(R8D1181).find((k) => r8d1181Level(k) >= 1)!
    expect(isR8D1181(hit)).toBe(true)
    expect(isR8D1181('nope')).toBe(false)
  })

  it('r8d1181Line 含文字', () => {
    const key = Object.keys(R8D1181)[0]
    expect(r8d1181Line(key)).toContain(r8d1181Of(key)!.text)
  })
})
