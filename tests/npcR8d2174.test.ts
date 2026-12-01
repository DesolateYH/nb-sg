import { describe, it, expect } from 'vitest'
import { R8D2174, r8d2174Of, r8d2174Line, r8d2174Level, isR8D2174, r8d2174Ids } from '../shared/social/npcR8d2174'

describe('NPC 粗犷姿', () => {
  it('每人都有粗犷姿记录', () => {
    for (const key of Object.keys(R8D2174)) {
      const v = r8d2174Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2174Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2174)[0]
    const v = r8d2174Of(key)!
    v.text = '污染'
    expect(r8d2174Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2174Of(bad)).toBeNull()
      expect(r8d2174Line(bad)).toBe('')
      expect(r8d2174Level(bad)).toBe(0)
      expect(isR8D2174(bad)).toBe(false)
    }
  })

  it('r8d2174Ids 与表键一致', () => {
    expect(r8d2174Ids()).toEqual(Object.keys(R8D2174))
  })

  it('r8d2174Level / isR8D2174 一致', () => {
    for (const key of Object.keys(R8D2174)) expect(r8d2174Level(key)).toBe(r8d2174Of(key)!.level)
    const hit = Object.keys(R8D2174).find((k) => r8d2174Level(k) >= 4)!
    expect(isR8D2174(hit)).toBe(true)
    expect(isR8D2174('nope')).toBe(false)
  })

  it('r8d2174Line 含文字', () => {
    const key = Object.keys(R8D2174)[0]
    expect(r8d2174Line(key)).toContain(r8d2174Of(key)!.text)
  })
})
