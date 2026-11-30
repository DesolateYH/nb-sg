import { describe, it, expect } from 'vitest'
import { R8D1121, r8d1121Of, r8d1121Line, r8d1121Level, isR8D1121, r8d1121Ids } from '../shared/social/npcR8d1121'

describe('NPC 认真情', () => {
  it('每人都有认真情记录', () => {
    for (const key of Object.keys(R8D1121)) {
      const v = r8d1121Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1121Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1121)[0]
    const v = r8d1121Of(key)!
    v.text = '污染'
    expect(r8d1121Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1121Of(bad)).toBeNull()
      expect(r8d1121Line(bad)).toBe('')
      expect(r8d1121Level(bad)).toBe(0)
      expect(isR8D1121(bad)).toBe(false)
    }
  })

  it('r8d1121Ids 与表键一致', () => {
    expect(r8d1121Ids()).toEqual(Object.keys(R8D1121))
  })

  it('r8d1121Level / isR8D1121 一致', () => {
    for (const key of Object.keys(R8D1121)) expect(r8d1121Level(key)).toBe(r8d1121Of(key)!.level)
    const hit = Object.keys(R8D1121).find((k) => r8d1121Level(k) >= 1)!
    expect(isR8D1121(hit)).toBe(true)
    expect(isR8D1121('nope')).toBe(false)
  })

  it('r8d1121Line 含文字', () => {
    const key = Object.keys(R8D1121)[0]
    expect(r8d1121Line(key)).toContain(r8d1121Of(key)!.text)
  })
})
