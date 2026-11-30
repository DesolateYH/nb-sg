import { describe, it, expect } from 'vitest'
import { R8D1659, r8d1659Of, r8d1659Line, r8d1659Level, isR8D1659, r8d1659Ids } from '../shared/social/npcR8d1659'

describe('NPC 纯真识', () => {
  it('每人都有纯真识记录', () => {
    for (const key of Object.keys(R8D1659)) {
      const v = r8d1659Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1659Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1659)[0]
    const v = r8d1659Of(key)!
    v.text = '污染'
    expect(r8d1659Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1659Of(bad)).toBeNull()
      expect(r8d1659Line(bad)).toBe('')
      expect(r8d1659Level(bad)).toBe(0)
      expect(isR8D1659(bad)).toBe(false)
    }
  })

  it('r8d1659Ids 与表键一致', () => {
    expect(r8d1659Ids()).toEqual(Object.keys(R8D1659))
  })

  it('r8d1659Level / isR8D1659 一致', () => {
    for (const key of Object.keys(R8D1659)) expect(r8d1659Level(key)).toBe(r8d1659Of(key)!.level)
    const hit = Object.keys(R8D1659).find((k) => r8d1659Level(k) >= 4)!
    expect(isR8D1659(hit)).toBe(true)
    expect(isR8D1659('nope')).toBe(false)
  })

  it('r8d1659Line 含文字', () => {
    const key = Object.keys(R8D1659)[0]
    expect(r8d1659Line(key)).toContain(r8d1659Of(key)!.text)
  })
})
