import { describe, it, expect } from 'vitest'
import { R8D0174, r8d0174Of, r8d0174Line, r8d0174Level, isR8D0174, r8d0174Ids } from '../shared/social/npcR8d0174'

describe('NPC 粗犷感', () => {
  it('每人都有粗犷感记录', () => {
    for (const key of Object.keys(R8D0174)) {
      const v = r8d0174Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0174Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0174)[0]
    const v = r8d0174Of(key)!
    v.text = '污染'
    expect(r8d0174Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0174Of(bad)).toBeNull()
      expect(r8d0174Line(bad)).toBe('')
      expect(r8d0174Level(bad)).toBe(0)
      expect(isR8D0174(bad)).toBe(false)
    }
  })

  it('r8d0174Ids 与表键一致', () => {
    expect(r8d0174Ids()).toEqual(Object.keys(R8D0174))
  })

  it('r8d0174Level / isR8D0174 一致', () => {
    for (const key of Object.keys(R8D0174)) expect(r8d0174Level(key)).toBe(r8d0174Of(key)!.level)
    const hit = Object.keys(R8D0174).find((k) => r8d0174Level(k) >= 4)!
    expect(isR8D0174(hit)).toBe(true)
    expect(isR8D0174('nope')).toBe(false)
  })

  it('r8d0174Line 含文字', () => {
    const key = Object.keys(R8D0174)[0]
    expect(r8d0174Line(key)).toContain(r8d0174Of(key)!.text)
  })
})
