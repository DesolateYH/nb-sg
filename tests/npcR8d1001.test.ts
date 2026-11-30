import { describe, it, expect } from 'vitest'
import { R8D1001, r8d1001Of, r8d1001Line, r8d1001Level, isR8D1001, r8d1001Ids } from '../shared/social/npcR8d1001'

describe('NPC 聪慧志', () => {
  it('每人都有聪慧志记录', () => {
    for (const key of Object.keys(R8D1001)) {
      const v = r8d1001Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1001Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1001)[0]
    const v = r8d1001Of(key)!
    v.text = '污染'
    expect(r8d1001Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1001Of(bad)).toBeNull()
      expect(r8d1001Line(bad)).toBe('')
      expect(r8d1001Level(bad)).toBe(0)
      expect(isR8D1001(bad)).toBe(false)
    }
  })

  it('r8d1001Ids 与表键一致', () => {
    expect(r8d1001Ids()).toEqual(Object.keys(R8D1001))
  })

  it('r8d1001Level / isR8D1001 一致', () => {
    for (const key of Object.keys(R8D1001)) expect(r8d1001Level(key)).toBe(r8d1001Of(key)!.level)
    const hit = Object.keys(R8D1001).find((k) => r8d1001Level(k) >= 1)!
    expect(isR8D1001(hit)).toBe(true)
    expect(isR8D1001('nope')).toBe(false)
  })

  it('r8d1001Line 含文字', () => {
    const key = Object.keys(R8D1001)[0]
    expect(r8d1001Line(key)).toContain(r8d1001Of(key)!.text)
  })
})
