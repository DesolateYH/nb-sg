import { describe, it, expect } from 'vitest'
import { R8D2112, r8d2112Of, r8d2112Line, r8d2112Level, isR8D2112, r8d2112Ids } from '../shared/social/npcR8d2112'

describe('NPC 镇定姿', () => {
  it('每人都有镇定姿记录', () => {
    for (const key of Object.keys(R8D2112)) {
      const v = r8d2112Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2112Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2112)[0]
    const v = r8d2112Of(key)!
    v.text = '污染'
    expect(r8d2112Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2112Of(bad)).toBeNull()
      expect(r8d2112Line(bad)).toBe('')
      expect(r8d2112Level(bad)).toBe(0)
      expect(isR8D2112(bad)).toBe(false)
    }
  })

  it('r8d2112Ids 与表键一致', () => {
    expect(r8d2112Ids()).toEqual(Object.keys(R8D2112))
  })

  it('r8d2112Level / isR8D2112 一致', () => {
    for (const key of Object.keys(R8D2112)) expect(r8d2112Level(key)).toBe(r8d2112Of(key)!.level)
    const hit = Object.keys(R8D2112).find((k) => r8d2112Level(k) >= 2)!
    expect(isR8D2112(hit)).toBe(true)
    expect(isR8D2112('nope')).toBe(false)
  })

  it('r8d2112Line 含文字', () => {
    const key = Object.keys(R8D2112)[0]
    expect(r8d2112Line(key)).toContain(r8d2112Of(key)!.text)
  })
})
