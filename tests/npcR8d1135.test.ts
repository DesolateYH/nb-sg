import { describe, it, expect } from 'vitest'
import { R8D1135, r8d1135Of, r8d1135Line, r8d1135Level, isR8D1135, r8d1135Ids } from '../shared/social/npcR8d1135'

describe('NPC 豁达情', () => {
  it('每人都有豁达情记录', () => {
    for (const key of Object.keys(R8D1135)) {
      const v = r8d1135Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1135Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1135)[0]
    const v = r8d1135Of(key)!
    v.text = '污染'
    expect(r8d1135Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1135Of(bad)).toBeNull()
      expect(r8d1135Line(bad)).toBe('')
      expect(r8d1135Level(bad)).toBe(0)
      expect(isR8D1135(bad)).toBe(false)
    }
  })

  it('r8d1135Ids 与表键一致', () => {
    expect(r8d1135Ids()).toEqual(Object.keys(R8D1135))
  })

  it('r8d1135Level / isR8D1135 一致', () => {
    for (const key of Object.keys(R8D1135)) expect(r8d1135Level(key)).toBe(r8d1135Of(key)!.level)
    const hit = Object.keys(R8D1135).find((k) => r8d1135Level(k) >= 5)!
    expect(isR8D1135(hit)).toBe(true)
    expect(isR8D1135('nope')).toBe(false)
  })

  it('r8d1135Line 含文字', () => {
    const key = Object.keys(R8D1135)[0]
    expect(r8d1135Line(key)).toContain(r8d1135Of(key)!.text)
  })
})
