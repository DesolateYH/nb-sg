import { describe, it, expect } from 'vitest'
import { R8D0932, r8d0932Of, r8d0932Line, r8d0932Level, isR8D0932, r8d0932Ids } from '../shared/social/npcR8d0932'

describe('NPC 热情锋', () => {
  it('每人都有热情锋记录', () => {
    for (const key of Object.keys(R8D0932)) {
      const v = r8d0932Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0932Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0932)[0]
    const v = r8d0932Of(key)!
    v.text = '污染'
    expect(r8d0932Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0932Of(bad)).toBeNull()
      expect(r8d0932Line(bad)).toBe('')
      expect(r8d0932Level(bad)).toBe(0)
      expect(isR8D0932(bad)).toBe(false)
    }
  })

  it('r8d0932Ids 与表键一致', () => {
    expect(r8d0932Ids()).toEqual(Object.keys(R8D0932))
  })

  it('r8d0932Level / isR8D0932 一致', () => {
    for (const key of Object.keys(R8D0932)) expect(r8d0932Level(key)).toBe(r8d0932Of(key)!.level)
    const hit = Object.keys(R8D0932).find((k) => r8d0932Level(k) >= 2)!
    expect(isR8D0932(hit)).toBe(true)
    expect(isR8D0932('nope')).toBe(false)
  })

  it('r8d0932Line 含文字', () => {
    const key = Object.keys(R8D0932)[0]
    expect(r8d0932Line(key)).toContain(r8d0932Of(key)!.text)
  })
})
