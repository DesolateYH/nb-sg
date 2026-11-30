import { describe, it, expect } from 'vitest'
import { R8D2108, r8d2108Of, r8d2108Line, r8d2108Level, isR8D2108, r8d2108Ids } from '../shared/social/npcR8d2108'

describe('NPC 沉稳姿', () => {
  it('每人都有沉稳姿记录', () => {
    for (const key of Object.keys(R8D2108)) {
      const v = r8d2108Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2108Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2108)[0]
    const v = r8d2108Of(key)!
    v.text = '污染'
    expect(r8d2108Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2108Of(bad)).toBeNull()
      expect(r8d2108Line(bad)).toBe('')
      expect(r8d2108Level(bad)).toBe(0)
      expect(isR8D2108(bad)).toBe(false)
    }
  })

  it('r8d2108Ids 与表键一致', () => {
    expect(r8d2108Ids()).toEqual(Object.keys(R8D2108))
  })

  it('r8d2108Level / isR8D2108 一致', () => {
    for (const key of Object.keys(R8D2108)) expect(r8d2108Level(key)).toBe(r8d2108Of(key)!.level)
    const hit = Object.keys(R8D2108).find((k) => r8d2108Level(k) >= 3)!
    expect(isR8D2108(hit)).toBe(true)
    expect(isR8D2108('nope')).toBe(false)
  })

  it('r8d2108Line 含文字', () => {
    const key = Object.keys(R8D2108)[0]
    expect(r8d2108Line(key)).toContain(r8d2108Of(key)!.text)
  })
})
