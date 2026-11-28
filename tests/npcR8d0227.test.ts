import { describe, it, expect } from 'vitest'
import { R8D0227, r8d0227Of, r8d0227Line, r8d0227Level, isR8D0227, r8d0227Ids } from '../shared/social/npcR8d0227'

describe('NPC 稳重性', () => {
  it('每人都有稳重性记录', () => {
    for (const key of Object.keys(R8D0227)) {
      const v = r8d0227Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0227Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0227)[0]
    const v = r8d0227Of(key)!
    v.text = '污染'
    expect(r8d0227Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0227Of(bad)).toBeNull()
      expect(r8d0227Line(bad)).toBe('')
      expect(r8d0227Level(bad)).toBe(0)
      expect(isR8D0227(bad)).toBe(false)
    }
  })

  it('r8d0227Ids 与表键一致', () => {
    expect(r8d0227Ids()).toEqual(Object.keys(R8D0227))
  })

  it('r8d0227Level / isR8D0227 一致', () => {
    for (const key of Object.keys(R8D0227)) expect(r8d0227Level(key)).toBe(r8d0227Of(key)!.level)
    const hit = Object.keys(R8D0227).find((k) => r8d0227Level(k) >= 2)!
    expect(isR8D0227(hit)).toBe(true)
    expect(isR8D0227('nope')).toBe(false)
  })

  it('r8d0227Line 含文字', () => {
    const key = Object.keys(R8D0227)[0]
    expect(r8d0227Line(key)).toContain(r8d0227Of(key)!.text)
  })
})
