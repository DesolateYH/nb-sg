import { describe, it, expect } from 'vitest'
import { R8D2451, r8d2451Of, r8d2451Line, r8d2451Level, isR8D2451, r8d2451Ids } from '../shared/social/npcR8d2451'

describe('NPC 正直魄', () => {
  it('每人都有正直魄记录', () => {
    for (const key of Object.keys(R8D2451)) {
      const v = r8d2451Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2451Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2451)[0]
    const v = r8d2451Of(key)!
    v.text = '污染'
    expect(r8d2451Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2451Of(bad)).toBeNull()
      expect(r8d2451Line(bad)).toBe('')
      expect(r8d2451Level(bad)).toBe(0)
      expect(isR8D2451(bad)).toBe(false)
    }
  })

  it('r8d2451Ids 与表键一致', () => {
    expect(r8d2451Ids()).toEqual(Object.keys(R8D2451))
  })

  it('r8d2451Level / isR8D2451 一致', () => {
    for (const key of Object.keys(R8D2451)) expect(r8d2451Level(key)).toBe(r8d2451Of(key)!.level)
    const hit = Object.keys(R8D2451).find((k) => r8d2451Level(k) >= 1)!
    expect(isR8D2451(hit)).toBe(true)
    expect(isR8D2451('nope')).toBe(false)
  })

  it('r8d2451Line 含文字', () => {
    const key = Object.keys(R8D2451)[0]
    expect(r8d2451Line(key)).toContain(r8d2451Of(key)!.text)
  })
})
