import { describe, it, expect } from 'vitest'
import { R8D2455, r8d2455Of, r8d2455Line, r8d2455Level, isR8D2455, r8d2455Ids } from '../shared/social/npcR8d2455'

describe('NPC 侠义魄', () => {
  it('每人都有侠义魄记录', () => {
    for (const key of Object.keys(R8D2455)) {
      const v = r8d2455Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2455Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2455)[0]
    const v = r8d2455Of(key)!
    v.text = '污染'
    expect(r8d2455Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2455Of(bad)).toBeNull()
      expect(r8d2455Line(bad)).toBe('')
      expect(r8d2455Level(bad)).toBe(0)
      expect(isR8D2455(bad)).toBe(false)
    }
  })

  it('r8d2455Ids 与表键一致', () => {
    expect(r8d2455Ids()).toEqual(Object.keys(R8D2455))
  })

  it('r8d2455Level / isR8D2455 一致', () => {
    for (const key of Object.keys(R8D2455)) expect(r8d2455Level(key)).toBe(r8d2455Of(key)!.level)
    const hit = Object.keys(R8D2455).find((k) => r8d2455Level(k) >= 5)!
    expect(isR8D2455(hit)).toBe(true)
    expect(isR8D2455('nope')).toBe(false)
  })

  it('r8d2455Line 含文字', () => {
    const key = Object.keys(R8D2455)[0]
    expect(r8d2455Line(key)).toContain(r8d2455Of(key)!.text)
  })
})
