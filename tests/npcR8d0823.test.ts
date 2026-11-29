import { describe, it, expect } from 'vitest'
import { R8D0823, r8d0823Of, r8d0823Line, r8d0823Level, isR8D0823, r8d0823Ids } from '../shared/social/npcR8d0823'

describe('NPC 细致胆', () => {
  it('每人都有细致胆记录', () => {
    for (const key of Object.keys(R8D0823)) {
      const v = r8d0823Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0823Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0823)[0]
    const v = r8d0823Of(key)!
    v.text = '污染'
    expect(r8d0823Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0823Of(bad)).toBeNull()
      expect(r8d0823Line(bad)).toBe('')
      expect(r8d0823Level(bad)).toBe(0)
      expect(isR8D0823(bad)).toBe(false)
    }
  })

  it('r8d0823Ids 与表键一致', () => {
    expect(r8d0823Ids()).toEqual(Object.keys(R8D0823))
  })

  it('r8d0823Level / isR8D0823 一致', () => {
    for (const key of Object.keys(R8D0823)) expect(r8d0823Level(key)).toBe(r8d0823Of(key)!.level)
    const hit = Object.keys(R8D0823).find((k) => r8d0823Level(k) >= 3)!
    expect(isR8D0823(hit)).toBe(true)
    expect(isR8D0823('nope')).toBe(false)
  })

  it('r8d0823Line 含文字', () => {
    const key = Object.keys(R8D0823)[0]
    expect(r8d0823Line(key)).toContain(r8d0823Of(key)!.text)
  })
})
