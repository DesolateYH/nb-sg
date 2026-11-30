import { describe, it, expect } from 'vitest'
import { R8D1045, r8d1045Of, r8d1045Line, r8d1045Level, isR8D1045, r8d1045Ids } from '../shared/social/npcR8d1045'

describe('NPC 警觉志', () => {
  it('每人都有警觉志记录', () => {
    for (const key of Object.keys(R8D1045)) {
      const v = r8d1045Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1045Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1045)[0]
    const v = r8d1045Of(key)!
    v.text = '污染'
    expect(r8d1045Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1045Of(bad)).toBeNull()
      expect(r8d1045Line(bad)).toBe('')
      expect(r8d1045Level(bad)).toBe(0)
      expect(isR8D1045(bad)).toBe(false)
    }
  })

  it('r8d1045Ids 与表键一致', () => {
    expect(r8d1045Ids()).toEqual(Object.keys(R8D1045))
  })

  it('r8d1045Level / isR8D1045 一致', () => {
    for (const key of Object.keys(R8D1045)) expect(r8d1045Level(key)).toBe(r8d1045Of(key)!.level)
    const hit = Object.keys(R8D1045).find((k) => r8d1045Level(k) >= 5)!
    expect(isR8D1045(hit)).toBe(true)
    expect(isR8D1045('nope')).toBe(false)
  })

  it('r8d1045Line 含文字', () => {
    const key = Object.keys(R8D1045)[0]
    expect(r8d1045Line(key)).toContain(r8d1045Of(key)!.text)
  })
})
