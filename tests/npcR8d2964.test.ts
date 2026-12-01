import { describe, it, expect } from 'vitest'
import { R8D2964, r8d2964Of, r8d2964Line, r8d2964Level, isR8D2964, r8d2964Ids } from '../shared/social/npcR8d2964'

describe('NPC 滑稽穆', () => {
  it('每人都有滑稽穆记录', () => {
    for (const key of Object.keys(R8D2964)) {
      const v = r8d2964Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2964Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2964)[0]
    const v = r8d2964Of(key)!
    v.text = '污染'
    expect(r8d2964Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2964Of(bad)).toBeNull()
      expect(r8d2964Line(bad)).toBe('')
      expect(r8d2964Level(bad)).toBe(0)
      expect(isR8D2964(bad)).toBe(false)
    }
  })

  it('r8d2964Ids 与表键一致', () => {
    expect(r8d2964Ids()).toEqual(Object.keys(R8D2964))
  })

  it('r8d2964Level / isR8D2964 一致', () => {
    for (const key of Object.keys(R8D2964)) expect(r8d2964Level(key)).toBe(r8d2964Of(key)!.level)
    const hit = Object.keys(R8D2964).find((k) => r8d2964Level(k) >= 4)!
    expect(isR8D2964(hit)).toBe(true)
    expect(isR8D2964('nope')).toBe(false)
  })

  it('r8d2964Line 含文字', () => {
    const key = Object.keys(R8D2964)[0]
    expect(r8d2964Line(key)).toContain(r8d2964Of(key)!.text)
  })
})
