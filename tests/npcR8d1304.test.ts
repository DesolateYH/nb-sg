import { describe, it, expect } from 'vitest'
import { R8D1304, r8d1304Of, r8d1304Line, r8d1304Level, isR8D1304, r8d1304Ids } from '../shared/social/npcR8d1304'

describe('NPC 伶俐念', () => {
  it('每人都有伶俐念记录', () => {
    for (const key of Object.keys(R8D1304)) {
      const v = r8d1304Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1304Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1304)[0]
    const v = r8d1304Of(key)!
    v.text = '污染'
    expect(r8d1304Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1304Of(bad)).toBeNull()
      expect(r8d1304Line(bad)).toBe('')
      expect(r8d1304Level(bad)).toBe(0)
      expect(isR8D1304(bad)).toBe(false)
    }
  })

  it('r8d1304Ids 与表键一致', () => {
    expect(r8d1304Ids()).toEqual(Object.keys(R8D1304))
  })

  it('r8d1304Level / isR8D1304 一致', () => {
    for (const key of Object.keys(R8D1304)) expect(r8d1304Level(key)).toBe(r8d1304Of(key)!.level)
    const hit = Object.keys(R8D1304).find((k) => r8d1304Level(k) >= 4)!
    expect(isR8D1304(hit)).toBe(true)
    expect(isR8D1304('nope')).toBe(false)
  })

  it('r8d1304Line 含文字', () => {
    const key = Object.keys(R8D1304)[0]
    expect(r8d1304Line(key)).toContain(r8d1304Of(key)!.text)
  })
})
