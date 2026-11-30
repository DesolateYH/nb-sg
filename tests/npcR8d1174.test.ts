import { describe, it, expect } from 'vitest'
import { R8D1174, r8d1174Of, r8d1174Line, r8d1174Level, isR8D1174, r8d1174Ids } from '../shared/social/npcR8d1174'

describe('NPC 粗犷情', () => {
  it('每人都有粗犷情记录', () => {
    for (const key of Object.keys(R8D1174)) {
      const v = r8d1174Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1174Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1174)[0]
    const v = r8d1174Of(key)!
    v.text = '污染'
    expect(r8d1174Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1174Of(bad)).toBeNull()
      expect(r8d1174Line(bad)).toBe('')
      expect(r8d1174Level(bad)).toBe(0)
      expect(isR8D1174(bad)).toBe(false)
    }
  })

  it('r8d1174Ids 与表键一致', () => {
    expect(r8d1174Ids()).toEqual(Object.keys(R8D1174))
  })

  it('r8d1174Level / isR8D1174 一致', () => {
    for (const key of Object.keys(R8D1174)) expect(r8d1174Level(key)).toBe(r8d1174Of(key)!.level)
    const hit = Object.keys(R8D1174).find((k) => r8d1174Level(k) >= 4)!
    expect(isR8D1174(hit)).toBe(true)
    expect(isR8D1174('nope')).toBe(false)
  })

  it('r8d1174Line 含文字', () => {
    const key = Object.keys(R8D1174)[0]
    expect(r8d1174Line(key)).toContain(r8d1174Of(key)!.text)
  })
})
