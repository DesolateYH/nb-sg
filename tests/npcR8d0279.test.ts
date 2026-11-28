import { describe, it, expect } from 'vitest'
import { R8D0279, r8d0279Of, r8d0279Line, r8d0279Level, isR8D0279, r8d0279Ids } from '../shared/social/npcR8d0279'

describe('NPC 细腻性', () => {
  it('每人都有细腻性记录', () => {
    for (const key of Object.keys(R8D0279)) {
      const v = r8d0279Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0279Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0279)[0]
    const v = r8d0279Of(key)!
    v.text = '污染'
    expect(r8d0279Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0279Of(bad)).toBeNull()
      expect(r8d0279Line(bad)).toBe('')
      expect(r8d0279Level(bad)).toBe(0)
      expect(isR8D0279(bad)).toBe(false)
    }
  })

  it('r8d0279Ids 与表键一致', () => {
    expect(r8d0279Ids()).toEqual(Object.keys(R8D0279))
  })

  it('r8d0279Level / isR8D0279 一致', () => {
    for (const key of Object.keys(R8D0279)) expect(r8d0279Level(key)).toBe(r8d0279Of(key)!.level)
    const hit = Object.keys(R8D0279).find((k) => r8d0279Level(k) >= 4)!
    expect(isR8D0279(hit)).toBe(true)
    expect(isR8D0279('nope')).toBe(false)
  })

  it('r8d0279Line 含文字', () => {
    const key = Object.keys(R8D0279)[0]
    expect(r8d0279Line(key)).toContain(r8d0279Of(key)!.text)
  })
})
