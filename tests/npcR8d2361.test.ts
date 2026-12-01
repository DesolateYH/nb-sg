import { describe, it, expect } from 'vitest'
import { R8D2361, r8d2361Of, r8d2361Line, r8d2361Level, isR8D2361, r8d2361Ids } from '../shared/social/npcR8d2361'

describe('NPC 幽默魂', () => {
  it('每人都有幽默魂记录', () => {
    for (const key of Object.keys(R8D2361)) {
      const v = r8d2361Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2361Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2361)[0]
    const v = r8d2361Of(key)!
    v.text = '污染'
    expect(r8d2361Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2361Of(bad)).toBeNull()
      expect(r8d2361Line(bad)).toBe('')
      expect(r8d2361Level(bad)).toBe(0)
      expect(isR8D2361(bad)).toBe(false)
    }
  })

  it('r8d2361Ids 与表键一致', () => {
    expect(r8d2361Ids()).toEqual(Object.keys(R8D2361))
  })

  it('r8d2361Level / isR8D2361 一致', () => {
    for (const key of Object.keys(R8D2361)) expect(r8d2361Level(key)).toBe(r8d2361Of(key)!.level)
    const hit = Object.keys(R8D2361).find((k) => r8d2361Level(k) >= 1)!
    expect(isR8D2361(hit)).toBe(true)
    expect(isR8D2361('nope')).toBe(false)
  })

  it('r8d2361Line 含文字', () => {
    const key = Object.keys(R8D2361)[0]
    expect(r8d2361Line(key)).toContain(r8d2361Of(key)!.text)
  })
})
