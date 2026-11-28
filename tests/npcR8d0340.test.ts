import { describe, it, expect } from 'vitest'
import { R8D0340, r8d0340Of, r8d0340Line, r8d0340Level, isR8D0340, r8d0340Ids } from '../shared/social/npcR8d0340'

describe('NPC 亲切心', () => {
  it('每人都有亲切心记录', () => {
    for (const key of Object.keys(R8D0340)) {
      const v = r8d0340Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0340Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0340)[0]
    const v = r8d0340Of(key)!
    v.text = '污染'
    expect(r8d0340Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0340Of(bad)).toBeNull()
      expect(r8d0340Line(bad)).toBe('')
      expect(r8d0340Level(bad)).toBe(0)
      expect(isR8D0340(bad)).toBe(false)
    }
  })

  it('r8d0340Ids 与表键一致', () => {
    expect(r8d0340Ids()).toEqual(Object.keys(R8D0340))
  })

  it('r8d0340Level / isR8D0340 一致', () => {
    for (const key of Object.keys(R8D0340)) expect(r8d0340Level(key)).toBe(r8d0340Of(key)!.level)
    const hit = Object.keys(R8D0340).find((k) => r8d0340Level(k) >= 5)!
    expect(isR8D0340(hit)).toBe(true)
    expect(isR8D0340('nope')).toBe(false)
  })

  it('r8d0340Line 含文字', () => {
    const key = Object.keys(R8D0340)[0]
    expect(r8d0340Line(key)).toContain(r8d0340Of(key)!.text)
  })
})
