import { describe, it, expect } from 'vitest'
import { R8D0981, r8d0981Of, r8d0981Line, r8d0981Level, isR8D0981, r8d0981Ids } from '../shared/social/npcR8d0981'

describe('NPC 体贴锋', () => {
  it('每人都有体贴锋记录', () => {
    for (const key of Object.keys(R8D0981)) {
      const v = r8d0981Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0981Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0981)[0]
    const v = r8d0981Of(key)!
    v.text = '污染'
    expect(r8d0981Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0981Of(bad)).toBeNull()
      expect(r8d0981Line(bad)).toBe('')
      expect(r8d0981Level(bad)).toBe(0)
      expect(isR8D0981(bad)).toBe(false)
    }
  })

  it('r8d0981Ids 与表键一致', () => {
    expect(r8d0981Ids()).toEqual(Object.keys(R8D0981))
  })

  it('r8d0981Level / isR8D0981 一致', () => {
    for (const key of Object.keys(R8D0981)) expect(r8d0981Level(key)).toBe(r8d0981Of(key)!.level)
    const hit = Object.keys(R8D0981).find((k) => r8d0981Level(k) >= 1)!
    expect(isR8D0981(hit)).toBe(true)
    expect(isR8D0981('nope')).toBe(false)
  })

  it('r8d0981Line 含文字', () => {
    const key = Object.keys(R8D0981)[0]
    expect(r8d0981Line(key)).toContain(r8d0981Of(key)!.text)
  })
})
