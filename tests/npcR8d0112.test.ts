import { describe, it, expect } from 'vitest'
import { R8D0112, r8d0112Of, r8d0112Line, r8d0112Level, isR8D0112, r8d0112Ids } from '../shared/social/npcR8d0112'

describe('NPC 镇定感', () => {
  it('每人都有镇定感记录', () => {
    for (const key of Object.keys(R8D0112)) {
      const v = r8d0112Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0112Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0112)[0]
    const v = r8d0112Of(key)!
    v.text = '污染'
    expect(r8d0112Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0112Of(bad)).toBeNull()
      expect(r8d0112Line(bad)).toBe('')
      expect(r8d0112Level(bad)).toBe(0)
      expect(isR8D0112(bad)).toBe(false)
    }
  })

  it('r8d0112Ids 与表键一致', () => {
    expect(r8d0112Ids()).toEqual(Object.keys(R8D0112))
  })

  it('r8d0112Level / isR8D0112 一致', () => {
    for (const key of Object.keys(R8D0112)) expect(r8d0112Level(key)).toBe(r8d0112Of(key)!.level)
    const hit = Object.keys(R8D0112).find((k) => r8d0112Level(k) >= 2)!
    expect(isR8D0112(hit)).toBe(true)
    expect(isR8D0112('nope')).toBe(false)
  })

  it('r8d0112Line 含文字', () => {
    const key = Object.keys(R8D0112)[0]
    expect(r8d0112Line(key)).toContain(r8d0112Of(key)!.text)
  })
})
