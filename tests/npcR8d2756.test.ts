import { describe, it, expect } from 'vitest'
import { R8D2756, r8d2756Of, r8d2756Line, r8d2756Level, isR8D2756, r8d2756Ids } from '../shared/social/npcR8d2756'

describe('NPC 仁厚朗', () => {
  it('每人都有仁厚朗记录', () => {
    for (const key of Object.keys(R8D2756)) {
      const v = r8d2756Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2756Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2756)[0]
    const v = r8d2756Of(key)!
    v.text = '污染'
    expect(r8d2756Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2756Of(bad)).toBeNull()
      expect(r8d2756Line(bad)).toBe('')
      expect(r8d2756Level(bad)).toBe(0)
      expect(isR8D2756(bad)).toBe(false)
    }
  })

  it('r8d2756Ids 与表键一致', () => {
    expect(r8d2756Ids()).toEqual(Object.keys(R8D2756))
  })

  it('r8d2756Level / isR8D2756 一致', () => {
    for (const key of Object.keys(R8D2756)) expect(r8d2756Level(key)).toBe(r8d2756Of(key)!.level)
    const hit = Object.keys(R8D2756).find((k) => r8d2756Level(k) >= 1)!
    expect(isR8D2756(hit)).toBe(true)
    expect(isR8D2756('nope')).toBe(false)
  })

  it('r8d2756Line 含文字', () => {
    const key = Object.keys(R8D2756)[0]
    expect(r8d2756Line(key)).toContain(r8d2756Of(key)!.text)
  })
})
