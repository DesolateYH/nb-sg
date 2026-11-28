import { describe, it, expect } from 'vitest'
import { R8D0430, r8d0430Of, r8d0430Line, r8d0430Level, isR8D0430, r8d0430Ids } from '../shared/social/npcR8d0430'

describe('NPC 诚恳气', () => {
  it('每人都有诚恳气记录', () => {
    for (const key of Object.keys(R8D0430)) {
      const v = r8d0430Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0430Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0430)[0]
    const v = r8d0430Of(key)!
    v.text = '污染'
    expect(r8d0430Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0430Of(bad)).toBeNull()
      expect(r8d0430Line(bad)).toBe('')
      expect(r8d0430Level(bad)).toBe(0)
      expect(isR8D0430(bad)).toBe(false)
    }
  })

  it('r8d0430Ids 与表键一致', () => {
    expect(r8d0430Ids()).toEqual(Object.keys(R8D0430))
  })

  it('r8d0430Level / isR8D0430 一致', () => {
    for (const key of Object.keys(R8D0430)) expect(r8d0430Level(key)).toBe(r8d0430Of(key)!.level)
    const hit = Object.keys(R8D0430).find((k) => r8d0430Level(k) >= 5)!
    expect(isR8D0430(hit)).toBe(true)
    expect(isR8D0430('nope')).toBe(false)
  })

  it('r8d0430Line 含文字', () => {
    const key = Object.keys(R8D0430)[0]
    expect(r8d0430Line(key)).toContain(r8d0430Of(key)!.text)
  })
})
