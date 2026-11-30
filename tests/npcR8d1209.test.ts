import { describe, it, expect } from 'vitest'
import { R8D1209, r8d1209Of, r8d1209Line, r8d1209Level, isR8D1209, r8d1209Ids } from '../shared/social/npcR8d1209'

describe('NPC 沉着意', () => {
  it('每人都有沉着意记录', () => {
    for (const key of Object.keys(R8D1209)) {
      const v = r8d1209Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1209Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1209)[0]
    const v = r8d1209Of(key)!
    v.text = '污染'
    expect(r8d1209Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1209Of(bad)).toBeNull()
      expect(r8d1209Line(bad)).toBe('')
      expect(r8d1209Level(bad)).toBe(0)
      expect(isR8D1209(bad)).toBe(false)
    }
  })

  it('r8d1209Ids 与表键一致', () => {
    expect(r8d1209Ids()).toEqual(Object.keys(R8D1209))
  })

  it('r8d1209Level / isR8D1209 一致', () => {
    for (const key of Object.keys(R8D1209)) expect(r8d1209Level(key)).toBe(r8d1209Of(key)!.level)
    const hit = Object.keys(R8D1209).find((k) => r8d1209Level(k) >= 4)!
    expect(isR8D1209(hit)).toBe(true)
    expect(isR8D1209('nope')).toBe(false)
  })

  it('r8d1209Line 含文字', () => {
    const key = Object.keys(R8D1209)[0]
    expect(r8d1209Line(key)).toContain(r8d1209Of(key)!.text)
  })
})
