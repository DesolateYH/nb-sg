import { describe, it, expect } from 'vitest'
import { R8D2279, r8d2279Of, r8d2279Line, r8d2279Level, isR8D2279, r8d2279Ids } from '../shared/social/npcR8d2279'

describe('NPC 细腻态', () => {
  it('每人都有细腻态记录', () => {
    for (const key of Object.keys(R8D2279)) {
      const v = r8d2279Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2279Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2279)[0]
    const v = r8d2279Of(key)!
    v.text = '污染'
    expect(r8d2279Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2279Of(bad)).toBeNull()
      expect(r8d2279Line(bad)).toBe('')
      expect(r8d2279Level(bad)).toBe(0)
      expect(isR8D2279(bad)).toBe(false)
    }
  })

  it('r8d2279Ids 与表键一致', () => {
    expect(r8d2279Ids()).toEqual(Object.keys(R8D2279))
  })

  it('r8d2279Level / isR8D2279 一致', () => {
    for (const key of Object.keys(R8D2279)) expect(r8d2279Level(key)).toBe(r8d2279Of(key)!.level)
    const hit = Object.keys(R8D2279).find((k) => r8d2279Level(k) >= 4)!
    expect(isR8D2279(hit)).toBe(true)
    expect(isR8D2279('nope')).toBe(false)
  })

  it('r8d2279Line 含文字', () => {
    const key = Object.keys(R8D2279)[0]
    expect(r8d2279Line(key)).toContain(r8d2279Of(key)!.text)
  })
})
