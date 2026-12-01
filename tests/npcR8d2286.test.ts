import { describe, it, expect } from 'vitest'
import { R8D2286, r8d2286Of, r8d2286Line, r8d2286Level, isR8D2286, r8d2286Ids } from '../shared/social/npcR8d2286'

describe('NPC 节约态', () => {
  it('每人都有节约态记录', () => {
    for (const key of Object.keys(R8D2286)) {
      const v = r8d2286Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2286Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2286)[0]
    const v = r8d2286Of(key)!
    v.text = '污染'
    expect(r8d2286Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2286Of(bad)).toBeNull()
      expect(r8d2286Line(bad)).toBe('')
      expect(r8d2286Level(bad)).toBe(0)
      expect(isR8D2286(bad)).toBe(false)
    }
  })

  it('r8d2286Ids 与表键一致', () => {
    expect(r8d2286Ids()).toEqual(Object.keys(R8D2286))
  })

  it('r8d2286Level / isR8D2286 一致', () => {
    for (const key of Object.keys(R8D2286)) expect(r8d2286Level(key)).toBe(r8d2286Of(key)!.level)
    const hit = Object.keys(R8D2286).find((k) => r8d2286Level(k) >= 1)!
    expect(isR8D2286(hit)).toBe(true)
    expect(isR8D2286('nope')).toBe(false)
  })

  it('r8d2286Line 含文字', () => {
    const key = Object.keys(R8D2286)[0]
    expect(r8d2286Line(key)).toContain(r8d2286Of(key)!.text)
  })
})
