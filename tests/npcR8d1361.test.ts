import { describe, it, expect } from 'vitest'
import { R8D1361, r8d1361Of, r8d1361Line, r8d1361Level, isR8D1361, r8d1361Ids } from '../shared/social/npcR8d1361'

describe('NPC 幽默念', () => {
  it('每人都有幽默念记录', () => {
    for (const key of Object.keys(R8D1361)) {
      const v = r8d1361Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1361Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1361)[0]
    const v = r8d1361Of(key)!
    v.text = '污染'
    expect(r8d1361Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1361Of(bad)).toBeNull()
      expect(r8d1361Line(bad)).toBe('')
      expect(r8d1361Level(bad)).toBe(0)
      expect(isR8D1361(bad)).toBe(false)
    }
  })

  it('r8d1361Ids 与表键一致', () => {
    expect(r8d1361Ids()).toEqual(Object.keys(R8D1361))
  })

  it('r8d1361Level / isR8D1361 一致', () => {
    for (const key of Object.keys(R8D1361)) expect(r8d1361Level(key)).toBe(r8d1361Of(key)!.level)
    const hit = Object.keys(R8D1361).find((k) => r8d1361Level(k) >= 1)!
    expect(isR8D1361(hit)).toBe(true)
    expect(isR8D1361('nope')).toBe(false)
  })

  it('r8d1361Line 含文字', () => {
    const key = Object.keys(R8D1361)[0]
    expect(r8d1361Line(key)).toContain(r8d1361Of(key)!.text)
  })
})
