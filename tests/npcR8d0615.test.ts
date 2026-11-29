import { describe, it, expect } from 'vitest'
import { R8D0615, r8d0615Of, r8d0615Line, r8d0615Level, isR8D0615, r8d0615Ids } from '../shared/social/npcR8d0615'

describe('NPC 刚强韵', () => {
  it('每人都有刚强韵记录', () => {
    for (const key of Object.keys(R8D0615)) {
      const v = r8d0615Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0615Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0615)[0]
    const v = r8d0615Of(key)!
    v.text = '污染'
    expect(r8d0615Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0615Of(bad)).toBeNull()
      expect(r8d0615Line(bad)).toBe('')
      expect(r8d0615Level(bad)).toBe(0)
      expect(isR8D0615(bad)).toBe(false)
    }
  })

  it('r8d0615Ids 与表键一致', () => {
    expect(r8d0615Ids()).toEqual(Object.keys(R8D0615))
  })

  it('r8d0615Level / isR8D0615 一致', () => {
    for (const key of Object.keys(R8D0615)) expect(r8d0615Level(key)).toBe(r8d0615Of(key)!.level)
    const hit = Object.keys(R8D0615).find((k) => r8d0615Level(k) >= 5)!
    expect(isR8D0615(hit)).toBe(true)
    expect(isR8D0615('nope')).toBe(false)
  })

  it('r8d0615Line 含文字', () => {
    const key = Object.keys(R8D0615)[0]
    expect(r8d0615Line(key)).toContain(r8d0615Of(key)!.text)
  })
})
