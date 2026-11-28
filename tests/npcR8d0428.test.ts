import { describe, it, expect } from 'vitest'
import { R8D0428, r8d0428Of, r8d0428Line, r8d0428Level, isR8D0428, r8d0428Ids } from '../shared/social/npcR8d0428'

describe('NPC 老实气', () => {
  it('每人都有老实气记录', () => {
    for (const key of Object.keys(R8D0428)) {
      const v = r8d0428Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0428Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0428)[0]
    const v = r8d0428Of(key)!
    v.text = '污染'
    expect(r8d0428Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0428Of(bad)).toBeNull()
      expect(r8d0428Line(bad)).toBe('')
      expect(r8d0428Level(bad)).toBe(0)
      expect(isR8D0428(bad)).toBe(false)
    }
  })

  it('r8d0428Ids 与表键一致', () => {
    expect(r8d0428Ids()).toEqual(Object.keys(R8D0428))
  })

  it('r8d0428Level / isR8D0428 一致', () => {
    for (const key of Object.keys(R8D0428)) expect(r8d0428Level(key)).toBe(r8d0428Of(key)!.level)
    const hit = Object.keys(R8D0428).find((k) => r8d0428Level(k) >= 3)!
    expect(isR8D0428(hit)).toBe(true)
    expect(isR8D0428('nope')).toBe(false)
  })

  it('r8d0428Line 含文字', () => {
    const key = Object.keys(R8D0428)[0]
    expect(r8d0428Line(key)).toContain(r8d0428Of(key)!.text)
  })
})
