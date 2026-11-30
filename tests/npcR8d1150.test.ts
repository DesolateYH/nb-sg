import { describe, it, expect } from 'vitest'
import { R8D1150, r8d1150Of, r8d1150Line, r8d1150Level, isR8D1150, r8d1150Ids } from '../shared/social/npcR8d1150'

describe('NPC 世故情', () => {
  it('每人都有世故情记录', () => {
    for (const key of Object.keys(R8D1150)) {
      const v = r8d1150Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1150Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1150)[0]
    const v = r8d1150Of(key)!
    v.text = '污染'
    expect(r8d1150Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1150Of(bad)).toBeNull()
      expect(r8d1150Line(bad)).toBe('')
      expect(r8d1150Level(bad)).toBe(0)
      expect(isR8D1150(bad)).toBe(false)
    }
  })

  it('r8d1150Ids 与表键一致', () => {
    expect(r8d1150Ids()).toEqual(Object.keys(R8D1150))
  })

  it('r8d1150Level / isR8D1150 一致', () => {
    for (const key of Object.keys(R8D1150)) expect(r8d1150Level(key)).toBe(r8d1150Of(key)!.level)
    const hit = Object.keys(R8D1150).find((k) => r8d1150Level(k) >= 5)!
    expect(isR8D1150(hit)).toBe(true)
    expect(isR8D1150('nope')).toBe(false)
  })

  it('r8d1150Line 含文字', () => {
    const key = Object.keys(R8D1150)[0]
    expect(r8d1150Line(key)).toContain(r8d1150Of(key)!.text)
  })
})
