import { describe, it, expect } from 'vitest'
import { R8D1451, r8d1451Of, r8d1451Line, r8d1451Level, isR8D1451, r8d1451Ids } from '../shared/social/npcR8d1451'

describe('NPC 正直思', () => {
  it('每人都有正直思记录', () => {
    for (const key of Object.keys(R8D1451)) {
      const v = r8d1451Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1451Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1451)[0]
    const v = r8d1451Of(key)!
    v.text = '污染'
    expect(r8d1451Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1451Of(bad)).toBeNull()
      expect(r8d1451Line(bad)).toBe('')
      expect(r8d1451Level(bad)).toBe(0)
      expect(isR8D1451(bad)).toBe(false)
    }
  })

  it('r8d1451Ids 与表键一致', () => {
    expect(r8d1451Ids()).toEqual(Object.keys(R8D1451))
  })

  it('r8d1451Level / isR8D1451 一致', () => {
    for (const key of Object.keys(R8D1451)) expect(r8d1451Level(key)).toBe(r8d1451Of(key)!.level)
    const hit = Object.keys(R8D1451).find((k) => r8d1451Level(k) >= 1)!
    expect(isR8D1451(hit)).toBe(true)
    expect(isR8D1451('nope')).toBe(false)
  })

  it('r8d1451Line 含文字', () => {
    const key = Object.keys(R8D1451)[0]
    expect(r8d1451Line(key)).toContain(r8d1451Of(key)!.text)
  })
})
