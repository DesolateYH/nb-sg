import { describe, it, expect } from 'vitest'
import { R8D0141, r8d0141Of, r8d0141Line, r8d0141Level, isR8D0141, r8d0141Ids } from '../shared/social/npcR8d0141'

describe('NPC 谦逊感', () => {
  it('每人都有谦逊感记录', () => {
    for (const key of Object.keys(R8D0141)) {
      const v = r8d0141Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0141Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0141)[0]
    const v = r8d0141Of(key)!
    v.text = '污染'
    expect(r8d0141Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0141Of(bad)).toBeNull()
      expect(r8d0141Line(bad)).toBe('')
      expect(r8d0141Level(bad)).toBe(0)
      expect(isR8D0141(bad)).toBe(false)
    }
  })

  it('r8d0141Ids 与表键一致', () => {
    expect(r8d0141Ids()).toEqual(Object.keys(R8D0141))
  })

  it('r8d0141Level / isR8D0141 一致', () => {
    for (const key of Object.keys(R8D0141)) expect(r8d0141Level(key)).toBe(r8d0141Of(key)!.level)
    const hit = Object.keys(R8D0141).find((k) => r8d0141Level(k) >= 1)!
    expect(isR8D0141(hit)).toBe(true)
    expect(isR8D0141('nope')).toBe(false)
  })

  it('r8d0141Line 含文字', () => {
    const key = Object.keys(R8D0141)[0]
    expect(r8d0141Line(key)).toContain(r8d0141Of(key)!.text)
  })
})
