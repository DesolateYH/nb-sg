import { describe, it, expect } from 'vitest'
import { R8D0337, r8d0337Of, r8d0337Line, r8d0337Level, isR8D0337, r8d0337Ids } from '../shared/social/npcR8d0337'

describe('NPC 宽容心', () => {
  it('每人都有宽容心记录', () => {
    for (const key of Object.keys(R8D0337)) {
      const v = r8d0337Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0337Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0337)[0]
    const v = r8d0337Of(key)!
    v.text = '污染'
    expect(r8d0337Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0337Of(bad)).toBeNull()
      expect(r8d0337Line(bad)).toBe('')
      expect(r8d0337Level(bad)).toBe(0)
      expect(isR8D0337(bad)).toBe(false)
    }
  })

  it('r8d0337Ids 与表键一致', () => {
    expect(r8d0337Ids()).toEqual(Object.keys(R8D0337))
  })

  it('r8d0337Level / isR8D0337 一致', () => {
    for (const key of Object.keys(R8D0337)) expect(r8d0337Level(key)).toBe(r8d0337Of(key)!.level)
    const hit = Object.keys(R8D0337).find((k) => r8d0337Level(k) >= 2)!
    expect(isR8D0337(hit)).toBe(true)
    expect(isR8D0337('nope')).toBe(false)
  })

  it('r8d0337Line 含文字', () => {
    const key = Object.keys(R8D0337)[0]
    expect(r8d0337Line(key)).toContain(r8d0337Of(key)!.text)
  })
})
