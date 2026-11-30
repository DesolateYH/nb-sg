import { describe, it, expect } from 'vitest'
import { R8D1347, r8d1347Of, r8d1347Line, r8d1347Level, isR8D1347, r8d1347Ids } from '../shared/social/npcR8d1347'

describe('NPC 精明念', () => {
  it('每人都有精明念记录', () => {
    for (const key of Object.keys(R8D1347)) {
      const v = r8d1347Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1347Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1347)[0]
    const v = r8d1347Of(key)!
    v.text = '污染'
    expect(r8d1347Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1347Of(bad)).toBeNull()
      expect(r8d1347Line(bad)).toBe('')
      expect(r8d1347Level(bad)).toBe(0)
      expect(isR8D1347(bad)).toBe(false)
    }
  })

  it('r8d1347Ids 与表键一致', () => {
    expect(r8d1347Ids()).toEqual(Object.keys(R8D1347))
  })

  it('r8d1347Level / isR8D1347 一致', () => {
    for (const key of Object.keys(R8D1347)) expect(r8d1347Level(key)).toBe(r8d1347Of(key)!.level)
    const hit = Object.keys(R8D1347).find((k) => r8d1347Level(k) >= 2)!
    expect(isR8D1347(hit)).toBe(true)
    expect(isR8D1347('nope')).toBe(false)
  })

  it('r8d1347Line 含文字', () => {
    const key = Object.keys(R8D1347)[0]
    expect(r8d1347Line(key)).toContain(r8d1347Of(key)!.text)
  })
})
