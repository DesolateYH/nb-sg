import { describe, it, expect } from 'vitest'
import { R8D1279, r8d1279Of, r8d1279Line, r8d1279Level, isR8D1279, r8d1279Ids } from '../shared/social/npcR8d1279'

describe('NPC 细腻意', () => {
  it('每人都有细腻意记录', () => {
    for (const key of Object.keys(R8D1279)) {
      const v = r8d1279Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1279Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1279)[0]
    const v = r8d1279Of(key)!
    v.text = '污染'
    expect(r8d1279Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1279Of(bad)).toBeNull()
      expect(r8d1279Line(bad)).toBe('')
      expect(r8d1279Level(bad)).toBe(0)
      expect(isR8D1279(bad)).toBe(false)
    }
  })

  it('r8d1279Ids 与表键一致', () => {
    expect(r8d1279Ids()).toEqual(Object.keys(R8D1279))
  })

  it('r8d1279Level / isR8D1279 一致', () => {
    for (const key of Object.keys(R8D1279)) expect(r8d1279Level(key)).toBe(r8d1279Of(key)!.level)
    const hit = Object.keys(R8D1279).find((k) => r8d1279Level(k) >= 4)!
    expect(isR8D1279(hit)).toBe(true)
    expect(isR8D1279('nope')).toBe(false)
  })

  it('r8d1279Line 含文字', () => {
    const key = Object.keys(R8D1279)[0]
    expect(r8d1279Line(key)).toContain(r8d1279Of(key)!.text)
  })
})
