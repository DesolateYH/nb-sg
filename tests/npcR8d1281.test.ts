import { describe, it, expect } from 'vitest'
import { R8D1281, r8d1281Of, r8d1281Line, r8d1281Level, isR8D1281, r8d1281Ids } from '../shared/social/npcR8d1281'

describe('NPC 体贴意', () => {
  it('每人都有体贴意记录', () => {
    for (const key of Object.keys(R8D1281)) {
      const v = r8d1281Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1281Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1281)[0]
    const v = r8d1281Of(key)!
    v.text = '污染'
    expect(r8d1281Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1281Of(bad)).toBeNull()
      expect(r8d1281Line(bad)).toBe('')
      expect(r8d1281Level(bad)).toBe(0)
      expect(isR8D1281(bad)).toBe(false)
    }
  })

  it('r8d1281Ids 与表键一致', () => {
    expect(r8d1281Ids()).toEqual(Object.keys(R8D1281))
  })

  it('r8d1281Level / isR8D1281 一致', () => {
    for (const key of Object.keys(R8D1281)) expect(r8d1281Level(key)).toBe(r8d1281Of(key)!.level)
    const hit = Object.keys(R8D1281).find((k) => r8d1281Level(k) >= 1)!
    expect(isR8D1281(hit)).toBe(true)
    expect(isR8D1281('nope')).toBe(false)
  })

  it('r8d1281Line 含文字', () => {
    const key = Object.keys(R8D1281)[0]
    expect(r8d1281Line(key)).toContain(r8d1281Of(key)!.text)
  })
})
