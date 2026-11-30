import { describe, it, expect } from 'vitest'
import { R8D1271, r8d1271Of, r8d1271Line, r8d1271Level, isR8D1271, r8d1271Ids } from '../shared/social/npcR8d1271'

describe('NPC 大胆意', () => {
  it('每人都有大胆意记录', () => {
    for (const key of Object.keys(R8D1271)) {
      const v = r8d1271Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1271Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1271)[0]
    const v = r8d1271Of(key)!
    v.text = '污染'
    expect(r8d1271Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1271Of(bad)).toBeNull()
      expect(r8d1271Line(bad)).toBe('')
      expect(r8d1271Level(bad)).toBe(0)
      expect(isR8D1271(bad)).toBe(false)
    }
  })

  it('r8d1271Ids 与表键一致', () => {
    expect(r8d1271Ids()).toEqual(Object.keys(R8D1271))
  })

  it('r8d1271Level / isR8D1271 一致', () => {
    for (const key of Object.keys(R8D1271)) expect(r8d1271Level(key)).toBe(r8d1271Of(key)!.level)
    const hit = Object.keys(R8D1271).find((k) => r8d1271Level(k) >= 1)!
    expect(isR8D1271(hit)).toBe(true)
    expect(isR8D1271('nope')).toBe(false)
  })

  it('r8d1271Line 含文字', () => {
    const key = Object.keys(R8D1271)[0]
    expect(r8d1271Line(key)).toContain(r8d1271Of(key)!.text)
  })
})
