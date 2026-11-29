import { describe, it, expect } from 'vitest'
import { R8D0688, r8d0688Of, r8d0688Line, r8d0688Level, isR8D0688, r8d0688Ids } from '../shared/social/npcR8d0688'

describe('NPC 清白韵', () => {
  it('每人都有清白韵记录', () => {
    for (const key of Object.keys(R8D0688)) {
      const v = r8d0688Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0688Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0688)[0]
    const v = r8d0688Of(key)!
    v.text = '污染'
    expect(r8d0688Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0688Of(bad)).toBeNull()
      expect(r8d0688Line(bad)).toBe('')
      expect(r8d0688Level(bad)).toBe(0)
      expect(isR8D0688(bad)).toBe(false)
    }
  })

  it('r8d0688Ids 与表键一致', () => {
    expect(r8d0688Ids()).toEqual(Object.keys(R8D0688))
  })

  it('r8d0688Level / isR8D0688 一致', () => {
    for (const key of Object.keys(R8D0688)) expect(r8d0688Level(key)).toBe(r8d0688Of(key)!.level)
    const hit = Object.keys(R8D0688).find((k) => r8d0688Level(k) >= 3)!
    expect(isR8D0688(hit)).toBe(true)
    expect(isR8D0688('nope')).toBe(false)
  })

  it('r8d0688Line 含文字', () => {
    const key = Object.keys(R8D0688)[0]
    expect(r8d0688Line(key)).toContain(r8d0688Of(key)!.text)
  })
})
