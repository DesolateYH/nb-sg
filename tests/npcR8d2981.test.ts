import { describe, it, expect } from 'vitest'
import { R8D2981, r8d2981Of, r8d2981Line, r8d2981Level, isR8D2981, r8d2981Ids } from '../shared/social/npcR8d2981'

describe('NPC 体贴穆', () => {
  it('每人都有体贴穆记录', () => {
    for (const key of Object.keys(R8D2981)) {
      const v = r8d2981Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2981Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2981)[0]
    const v = r8d2981Of(key)!
    v.text = '污染'
    expect(r8d2981Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2981Of(bad)).toBeNull()
      expect(r8d2981Line(bad)).toBe('')
      expect(r8d2981Level(bad)).toBe(0)
      expect(isR8D2981(bad)).toBe(false)
    }
  })

  it('r8d2981Ids 与表键一致', () => {
    expect(r8d2981Ids()).toEqual(Object.keys(R8D2981))
  })

  it('r8d2981Level / isR8D2981 一致', () => {
    for (const key of Object.keys(R8D2981)) expect(r8d2981Level(key)).toBe(r8d2981Of(key)!.level)
    const hit = Object.keys(R8D2981).find((k) => r8d2981Level(k) >= 1)!
    expect(isR8D2981(hit)).toBe(true)
    expect(isR8D2981('nope')).toBe(false)
  })

  it('r8d2981Line 含文字', () => {
    const key = Object.keys(R8D2981)[0]
    expect(r8d2981Line(key)).toContain(r8d2981Of(key)!.text)
  })
})
