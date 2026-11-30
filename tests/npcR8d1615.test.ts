import { describe, it, expect } from 'vitest'
import { R8D1615, r8d1615Of, r8d1615Line, r8d1615Level, isR8D1615, r8d1615Ids } from '../shared/social/npcR8d1615'

describe('NPC 刚强识', () => {
  it('每人都有刚强识记录', () => {
    for (const key of Object.keys(R8D1615)) {
      const v = r8d1615Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1615Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1615)[0]
    const v = r8d1615Of(key)!
    v.text = '污染'
    expect(r8d1615Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1615Of(bad)).toBeNull()
      expect(r8d1615Line(bad)).toBe('')
      expect(r8d1615Level(bad)).toBe(0)
      expect(isR8D1615(bad)).toBe(false)
    }
  })

  it('r8d1615Ids 与表键一致', () => {
    expect(r8d1615Ids()).toEqual(Object.keys(R8D1615))
  })

  it('r8d1615Level / isR8D1615 一致', () => {
    for (const key of Object.keys(R8D1615)) expect(r8d1615Level(key)).toBe(r8d1615Of(key)!.level)
    const hit = Object.keys(R8D1615).find((k) => r8d1615Level(k) >= 5)!
    expect(isR8D1615(hit)).toBe(true)
    expect(isR8D1615('nope')).toBe(false)
  })

  it('r8d1615Line 含文字', () => {
    const key = Object.keys(R8D1615)[0]
    expect(r8d1615Line(key)).toContain(r8d1615Of(key)!.text)
  })
})
