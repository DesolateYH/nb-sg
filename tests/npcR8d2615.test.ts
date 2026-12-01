import { describe, it, expect } from 'vitest'
import { R8D2615, r8d2615Of, r8d2615Line, r8d2615Level, isR8D2615, r8d2615Ids } from '../shared/social/npcR8d2615'

describe('NPC 刚强韧', () => {
  it('每人都有刚强韧记录', () => {
    for (const key of Object.keys(R8D2615)) {
      const v = r8d2615Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2615Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2615)[0]
    const v = r8d2615Of(key)!
    v.text = '污染'
    expect(r8d2615Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2615Of(bad)).toBeNull()
      expect(r8d2615Line(bad)).toBe('')
      expect(r8d2615Level(bad)).toBe(0)
      expect(isR8D2615(bad)).toBe(false)
    }
  })

  it('r8d2615Ids 与表键一致', () => {
    expect(r8d2615Ids()).toEqual(Object.keys(R8D2615))
  })

  it('r8d2615Level / isR8D2615 一致', () => {
    for (const key of Object.keys(R8D2615)) expect(r8d2615Level(key)).toBe(r8d2615Of(key)!.level)
    const hit = Object.keys(R8D2615).find((k) => r8d2615Level(k) >= 5)!
    expect(isR8D2615(hit)).toBe(true)
    expect(isR8D2615('nope')).toBe(false)
  })

  it('r8d2615Line 含文字', () => {
    const key = Object.keys(R8D2615)[0]
    expect(r8d2615Line(key)).toContain(r8d2615Of(key)!.text)
  })
})
