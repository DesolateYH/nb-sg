import { describe, it, expect } from 'vitest'
import { R8D0912, r8d0912Of, r8d0912Line, r8d0912Level, isR8D0912, r8d0912Ids } from '../shared/social/npcR8d0912'

describe('NPC 镇定锋', () => {
  it('每人都有镇定锋记录', () => {
    for (const key of Object.keys(R8D0912)) {
      const v = r8d0912Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0912Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0912)[0]
    const v = r8d0912Of(key)!
    v.text = '污染'
    expect(r8d0912Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0912Of(bad)).toBeNull()
      expect(r8d0912Line(bad)).toBe('')
      expect(r8d0912Level(bad)).toBe(0)
      expect(isR8D0912(bad)).toBe(false)
    }
  })

  it('r8d0912Ids 与表键一致', () => {
    expect(r8d0912Ids()).toEqual(Object.keys(R8D0912))
  })

  it('r8d0912Level / isR8D0912 一致', () => {
    for (const key of Object.keys(R8D0912)) expect(r8d0912Level(key)).toBe(r8d0912Of(key)!.level)
    const hit = Object.keys(R8D0912).find((k) => r8d0912Level(k) >= 2)!
    expect(isR8D0912(hit)).toBe(true)
    expect(isR8D0912('nope')).toBe(false)
  })

  it('r8d0912Line 含文字', () => {
    const key = Object.keys(R8D0912)[0]
    expect(r8d0912Line(key)).toContain(r8d0912Of(key)!.text)
  })
})
