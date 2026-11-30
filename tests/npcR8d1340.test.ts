import { describe, it, expect } from 'vitest'
import { R8D1340, r8d1340Of, r8d1340Line, r8d1340Level, isR8D1340, r8d1340Ids } from '../shared/social/npcR8d1340'

describe('NPC 亲切念', () => {
  it('每人都有亲切念记录', () => {
    for (const key of Object.keys(R8D1340)) {
      const v = r8d1340Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1340Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1340)[0]
    const v = r8d1340Of(key)!
    v.text = '污染'
    expect(r8d1340Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1340Of(bad)).toBeNull()
      expect(r8d1340Line(bad)).toBe('')
      expect(r8d1340Level(bad)).toBe(0)
      expect(isR8D1340(bad)).toBe(false)
    }
  })

  it('r8d1340Ids 与表键一致', () => {
    expect(r8d1340Ids()).toEqual(Object.keys(R8D1340))
  })

  it('r8d1340Level / isR8D1340 一致', () => {
    for (const key of Object.keys(R8D1340)) expect(r8d1340Level(key)).toBe(r8d1340Of(key)!.level)
    const hit = Object.keys(R8D1340).find((k) => r8d1340Level(k) >= 5)!
    expect(isR8D1340(hit)).toBe(true)
    expect(isR8D1340('nope')).toBe(false)
  })

  it('r8d1340Line 含文字', () => {
    const key = Object.keys(R8D1340)[0]
    expect(r8d1340Line(key)).toContain(r8d1340Of(key)!.text)
  })
})
