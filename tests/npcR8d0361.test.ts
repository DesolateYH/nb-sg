import { describe, it, expect } from 'vitest'
import { R8D0361, r8d0361Of, r8d0361Line, r8d0361Level, isR8D0361, r8d0361Ids } from '../shared/social/npcR8d0361'

describe('NPC 幽默心', () => {
  it('每人都有幽默心记录', () => {
    for (const key of Object.keys(R8D0361)) {
      const v = r8d0361Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0361Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0361)[0]
    const v = r8d0361Of(key)!
    v.text = '污染'
    expect(r8d0361Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0361Of(bad)).toBeNull()
      expect(r8d0361Line(bad)).toBe('')
      expect(r8d0361Level(bad)).toBe(0)
      expect(isR8D0361(bad)).toBe(false)
    }
  })

  it('r8d0361Ids 与表键一致', () => {
    expect(r8d0361Ids()).toEqual(Object.keys(R8D0361))
  })

  it('r8d0361Level / isR8D0361 一致', () => {
    for (const key of Object.keys(R8D0361)) expect(r8d0361Level(key)).toBe(r8d0361Of(key)!.level)
    const hit = Object.keys(R8D0361).find((k) => r8d0361Level(k) >= 1)!
    expect(isR8D0361(hit)).toBe(true)
    expect(isR8D0361('nope')).toBe(false)
  })

  it('r8d0361Line 含文字', () => {
    const key = Object.keys(R8D0361)[0]
    expect(r8d0361Line(key)).toContain(r8d0361Of(key)!.text)
  })
})
