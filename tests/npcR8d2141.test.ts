import { describe, it, expect } from 'vitest'
import { R8D2141, r8d2141Of, r8d2141Line, r8d2141Level, isR8D2141, r8d2141Ids } from '../shared/social/npcR8d2141'

describe('NPC 谦逊姿', () => {
  it('每人都有谦逊姿记录', () => {
    for (const key of Object.keys(R8D2141)) {
      const v = r8d2141Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2141Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2141)[0]
    const v = r8d2141Of(key)!
    v.text = '污染'
    expect(r8d2141Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2141Of(bad)).toBeNull()
      expect(r8d2141Line(bad)).toBe('')
      expect(r8d2141Level(bad)).toBe(0)
      expect(isR8D2141(bad)).toBe(false)
    }
  })

  it('r8d2141Ids 与表键一致', () => {
    expect(r8d2141Ids()).toEqual(Object.keys(R8D2141))
  })

  it('r8d2141Level / isR8D2141 一致', () => {
    for (const key of Object.keys(R8D2141)) expect(r8d2141Level(key)).toBe(r8d2141Of(key)!.level)
    const hit = Object.keys(R8D2141).find((k) => r8d2141Level(k) >= 1)!
    expect(isR8D2141(hit)).toBe(true)
    expect(isR8D2141('nope')).toBe(false)
  })

  it('r8d2141Line 含文字', () => {
    const key = Object.keys(R8D2141)[0]
    expect(r8d2141Line(key)).toContain(r8d2141Of(key)!.text)
  })
})
