import { describe, it, expect } from 'vitest'
import { R8D2453, r8d2453Of, r8d2453Line, r8d2453Level, isR8D2453, r8d2453Ids } from '../shared/social/npcR8d2453'

describe('NPC 刚直魄', () => {
  it('每人都有刚直魄记录', () => {
    for (const key of Object.keys(R8D2453)) {
      const v = r8d2453Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2453Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2453)[0]
    const v = r8d2453Of(key)!
    v.text = '污染'
    expect(r8d2453Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2453Of(bad)).toBeNull()
      expect(r8d2453Line(bad)).toBe('')
      expect(r8d2453Level(bad)).toBe(0)
      expect(isR8D2453(bad)).toBe(false)
    }
  })

  it('r8d2453Ids 与表键一致', () => {
    expect(r8d2453Ids()).toEqual(Object.keys(R8D2453))
  })

  it('r8d2453Level / isR8D2453 一致', () => {
    for (const key of Object.keys(R8D2453)) expect(r8d2453Level(key)).toBe(r8d2453Of(key)!.level)
    const hit = Object.keys(R8D2453).find((k) => r8d2453Level(k) >= 3)!
    expect(isR8D2453(hit)).toBe(true)
    expect(isR8D2453('nope')).toBe(false)
  })

  it('r8d2453Line 含文字', () => {
    const key = Object.keys(R8D2453)[0]
    expect(r8d2453Line(key)).toContain(r8d2453Of(key)!.text)
  })
})
