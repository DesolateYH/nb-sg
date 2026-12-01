import { describe, it, expect } from 'vitest'
import { R8D2936, r8d2936Of, r8d2936Line, r8d2936Level, isR8D2936, r8d2936Ids } from '../shared/social/npcR8d2936'

describe('NPC 大度穆', () => {
  it('每人都有大度穆记录', () => {
    for (const key of Object.keys(R8D2936)) {
      const v = r8d2936Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2936Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2936)[0]
    const v = r8d2936Of(key)!
    v.text = '污染'
    expect(r8d2936Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2936Of(bad)).toBeNull()
      expect(r8d2936Line(bad)).toBe('')
      expect(r8d2936Level(bad)).toBe(0)
      expect(isR8D2936(bad)).toBe(false)
    }
  })

  it('r8d2936Ids 与表键一致', () => {
    expect(r8d2936Ids()).toEqual(Object.keys(R8D2936))
  })

  it('r8d2936Level / isR8D2936 一致', () => {
    for (const key of Object.keys(R8D2936)) expect(r8d2936Level(key)).toBe(r8d2936Of(key)!.level)
    const hit = Object.keys(R8D2936).find((k) => r8d2936Level(k) >= 1)!
    expect(isR8D2936(hit)).toBe(true)
    expect(isR8D2936('nope')).toBe(false)
  })

  it('r8d2936Line 含文字', () => {
    const key = Object.keys(R8D2936)[0]
    expect(r8d2936Line(key)).toContain(r8d2936Of(key)!.text)
  })
})
