import { describe, it, expect } from 'vitest'
import { R8D2488, r8d2488Of, r8d2488Line, r8d2488Level, isR8D2488, r8d2488Ids } from '../shared/social/npcR8d2488'

describe('NPC 清白魄', () => {
  it('每人都有清白魄记录', () => {
    for (const key of Object.keys(R8D2488)) {
      const v = r8d2488Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2488Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2488)[0]
    const v = r8d2488Of(key)!
    v.text = '污染'
    expect(r8d2488Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2488Of(bad)).toBeNull()
      expect(r8d2488Line(bad)).toBe('')
      expect(r8d2488Level(bad)).toBe(0)
      expect(isR8D2488(bad)).toBe(false)
    }
  })

  it('r8d2488Ids 与表键一致', () => {
    expect(r8d2488Ids()).toEqual(Object.keys(R8D2488))
  })

  it('r8d2488Level / isR8D2488 一致', () => {
    for (const key of Object.keys(R8D2488)) expect(r8d2488Level(key)).toBe(r8d2488Of(key)!.level)
    const hit = Object.keys(R8D2488).find((k) => r8d2488Level(k) >= 3)!
    expect(isR8D2488(hit)).toBe(true)
    expect(isR8D2488('nope')).toBe(false)
  })

  it('r8d2488Line 含文字', () => {
    const key = Object.keys(R8D2488)[0]
    expect(r8d2488Line(key)).toContain(r8d2488Of(key)!.text)
  })
})
