import { describe, it, expect } from 'vitest'
import { R8D0756, r8d0756Of, r8d0756Line, r8d0756Level, isR8D0756, r8d0756Ids } from '../shared/social/npcR8d0756'

describe('NPC 仁厚骨', () => {
  it('每人都有仁厚骨记录', () => {
    for (const key of Object.keys(R8D0756)) {
      const v = r8d0756Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0756Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0756)[0]
    const v = r8d0756Of(key)!
    v.text = '污染'
    expect(r8d0756Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0756Of(bad)).toBeNull()
      expect(r8d0756Line(bad)).toBe('')
      expect(r8d0756Level(bad)).toBe(0)
      expect(isR8D0756(bad)).toBe(false)
    }
  })

  it('r8d0756Ids 与表键一致', () => {
    expect(r8d0756Ids()).toEqual(Object.keys(R8D0756))
  })

  it('r8d0756Level / isR8D0756 一致', () => {
    for (const key of Object.keys(R8D0756)) expect(r8d0756Level(key)).toBe(r8d0756Of(key)!.level)
    const hit = Object.keys(R8D0756).find((k) => r8d0756Level(k) >= 1)!
    expect(isR8D0756(hit)).toBe(true)
    expect(isR8D0756('nope')).toBe(false)
  })

  it('r8d0756Line 含文字', () => {
    const key = Object.keys(R8D0756)[0]
    expect(r8d0756Line(key)).toContain(r8d0756Of(key)!.text)
  })
})
