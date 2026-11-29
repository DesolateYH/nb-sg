import { describe, it, expect } from 'vitest'
import { R8D0962, r8d0962Of, r8d0962Line, r8d0962Level, isR8D0962, r8d0962Ids } from '../shared/social/npcR8d0962'

describe('NPC 诙谐锋', () => {
  it('每人都有诙谐锋记录', () => {
    for (const key of Object.keys(R8D0962)) {
      const v = r8d0962Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0962Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0962)[0]
    const v = r8d0962Of(key)!
    v.text = '污染'
    expect(r8d0962Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0962Of(bad)).toBeNull()
      expect(r8d0962Line(bad)).toBe('')
      expect(r8d0962Level(bad)).toBe(0)
      expect(isR8D0962(bad)).toBe(false)
    }
  })

  it('r8d0962Ids 与表键一致', () => {
    expect(r8d0962Ids()).toEqual(Object.keys(R8D0962))
  })

  it('r8d0962Level / isR8D0962 一致', () => {
    for (const key of Object.keys(R8D0962)) expect(r8d0962Level(key)).toBe(r8d0962Of(key)!.level)
    const hit = Object.keys(R8D0962).find((k) => r8d0962Level(k) >= 2)!
    expect(isR8D0962(hit)).toBe(true)
    expect(isR8D0962('nope')).toBe(false)
  })

  it('r8d0962Line 含文字', () => {
    const key = Object.keys(R8D0962)[0]
    expect(r8d0962Line(key)).toContain(r8d0962Of(key)!.text)
  })
})
