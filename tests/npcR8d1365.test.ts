import { describe, it, expect } from 'vitest'
import { R8D1365, r8d1365Of, r8d1365Line, r8d1365Level, isR8D1365, r8d1365Ids } from '../shared/social/npcR8d1365'

describe('NPC 自信念', () => {
  it('每人都有自信念记录', () => {
    for (const key of Object.keys(R8D1365)) {
      const v = r8d1365Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1365Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1365)[0]
    const v = r8d1365Of(key)!
    v.text = '污染'
    expect(r8d1365Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1365Of(bad)).toBeNull()
      expect(r8d1365Line(bad)).toBe('')
      expect(r8d1365Level(bad)).toBe(0)
      expect(isR8D1365(bad)).toBe(false)
    }
  })

  it('r8d1365Ids 与表键一致', () => {
    expect(r8d1365Ids()).toEqual(Object.keys(R8D1365))
  })

  it('r8d1365Level / isR8D1365 一致', () => {
    for (const key of Object.keys(R8D1365)) expect(r8d1365Level(key)).toBe(r8d1365Of(key)!.level)
    const hit = Object.keys(R8D1365).find((k) => r8d1365Level(k) >= 5)!
    expect(isR8D1365(hit)).toBe(true)
    expect(isR8D1365('nope')).toBe(false)
  })

  it('r8d1365Line 含文字', () => {
    const key = Object.keys(R8D1365)[0]
    expect(r8d1365Line(key)).toContain(r8d1365Of(key)!.text)
  })
})
