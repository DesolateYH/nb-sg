import { describe, it, expect } from 'vitest'
import { R8D0045, r8d0045Of, r8d0045Line, r8d0045Level, isR8D0045, r8d0045Ids } from '../shared/social/npcR8d0045'

describe('NPC 警觉度', () => {
  it('每人都有警觉度记录', () => {
    for (const key of Object.keys(R8D0045)) {
      const v = r8d0045Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0045Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0045)[0]
    const v = r8d0045Of(key)!
    v.text = '污染'
    expect(r8d0045Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0045Of(bad)).toBeNull()
      expect(r8d0045Line(bad)).toBe('')
      expect(r8d0045Level(bad)).toBe(0)
      expect(isR8D0045(bad)).toBe(false)
    }
  })

  it('r8d0045Ids 与表键一致', () => {
    expect(r8d0045Ids()).toEqual(Object.keys(R8D0045))
  })

  it('r8d0045Level / isR8D0045 一致', () => {
    for (const key of Object.keys(R8D0045)) expect(r8d0045Level(key)).toBe(r8d0045Of(key)!.level)
    const hit = Object.keys(R8D0045).find((k) => r8d0045Level(k) >= 5)!
    expect(isR8D0045(hit)).toBe(true)
    expect(isR8D0045('nope')).toBe(false)
  })

  it('r8d0045Line 含文字', () => {
    const key = Object.keys(R8D0045)[0]
    expect(r8d0045Line(key)).toContain(r8d0045Of(key)!.text)
  })
})
