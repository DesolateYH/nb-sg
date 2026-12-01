import { describe, it, expect } from 'vitest'
import { R8D2932, r8d2932Of, r8d2932Line, r8d2932Level, isR8D2932, r8d2932Ids } from '../shared/social/npcR8d2932'

describe('NPC 热情穆', () => {
  it('每人都有热情穆记录', () => {
    for (const key of Object.keys(R8D2932)) {
      const v = r8d2932Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2932Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2932)[0]
    const v = r8d2932Of(key)!
    v.text = '污染'
    expect(r8d2932Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2932Of(bad)).toBeNull()
      expect(r8d2932Line(bad)).toBe('')
      expect(r8d2932Level(bad)).toBe(0)
      expect(isR8D2932(bad)).toBe(false)
    }
  })

  it('r8d2932Ids 与表键一致', () => {
    expect(r8d2932Ids()).toEqual(Object.keys(R8D2932))
  })

  it('r8d2932Level / isR8D2932 一致', () => {
    for (const key of Object.keys(R8D2932)) expect(r8d2932Level(key)).toBe(r8d2932Of(key)!.level)
    const hit = Object.keys(R8D2932).find((k) => r8d2932Level(k) >= 2)!
    expect(isR8D2932(hit)).toBe(true)
    expect(isR8D2932('nope')).toBe(false)
  })

  it('r8d2932Line 含文字', () => {
    const key = Object.keys(R8D2932)[0]
    expect(r8d2932Line(key)).toContain(r8d2932Of(key)!.text)
  })
})
