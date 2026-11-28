import { describe, it, expect } from 'vitest'
import { R8D0278, r8d0278Of, r8d0278Line, r8d0278Level, isR8D0278, r8d0278Ids } from '../shared/social/npcR8d0278'

describe('NPC 真诚性', () => {
  it('每人都有真诚性记录', () => {
    for (const key of Object.keys(R8D0278)) {
      const v = r8d0278Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0278Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0278)[0]
    const v = r8d0278Of(key)!
    v.text = '污染'
    expect(r8d0278Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0278Of(bad)).toBeNull()
      expect(r8d0278Line(bad)).toBe('')
      expect(r8d0278Level(bad)).toBe(0)
      expect(isR8D0278(bad)).toBe(false)
    }
  })

  it('r8d0278Ids 与表键一致', () => {
    expect(r8d0278Ids()).toEqual(Object.keys(R8D0278))
  })

  it('r8d0278Level / isR8D0278 一致', () => {
    for (const key of Object.keys(R8D0278)) expect(r8d0278Level(key)).toBe(r8d0278Of(key)!.level)
    const hit = Object.keys(R8D0278).find((k) => r8d0278Level(k) >= 3)!
    expect(isR8D0278(hit)).toBe(true)
    expect(isR8D0278('nope')).toBe(false)
  })

  it('r8d0278Line 含文字', () => {
    const key = Object.keys(R8D0278)[0]
    expect(r8d0278Line(key)).toContain(r8d0278Of(key)!.text)
  })
})
