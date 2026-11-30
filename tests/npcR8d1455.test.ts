import { describe, it, expect } from 'vitest'
import { R8D1455, r8d1455Of, r8d1455Line, r8d1455Level, isR8D1455, r8d1455Ids } from '../shared/social/npcR8d1455'

describe('NPC 侠义思', () => {
  it('每人都有侠义思记录', () => {
    for (const key of Object.keys(R8D1455)) {
      const v = r8d1455Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1455Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1455)[0]
    const v = r8d1455Of(key)!
    v.text = '污染'
    expect(r8d1455Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1455Of(bad)).toBeNull()
      expect(r8d1455Line(bad)).toBe('')
      expect(r8d1455Level(bad)).toBe(0)
      expect(isR8D1455(bad)).toBe(false)
    }
  })

  it('r8d1455Ids 与表键一致', () => {
    expect(r8d1455Ids()).toEqual(Object.keys(R8D1455))
  })

  it('r8d1455Level / isR8D1455 一致', () => {
    for (const key of Object.keys(R8D1455)) expect(r8d1455Level(key)).toBe(r8d1455Of(key)!.level)
    const hit = Object.keys(R8D1455).find((k) => r8d1455Level(k) >= 5)!
    expect(isR8D1455(hit)).toBe(true)
    expect(isR8D1455('nope')).toBe(false)
  })

  it('r8d1455Line 含文字', () => {
    const key = Object.keys(R8D1455)[0]
    expect(r8d1455Line(key)).toContain(r8d1455Of(key)!.text)
  })
})
