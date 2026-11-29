import { describe, it, expect } from 'vitest'
import { R8D0659, r8d0659Of, r8d0659Line, r8d0659Level, isR8D0659, r8d0659Ids } from '../shared/social/npcR8d0659'

describe('NPC 纯真韵', () => {
  it('每人都有纯真韵记录', () => {
    for (const key of Object.keys(R8D0659)) {
      const v = r8d0659Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0659Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0659)[0]
    const v = r8d0659Of(key)!
    v.text = '污染'
    expect(r8d0659Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0659Of(bad)).toBeNull()
      expect(r8d0659Line(bad)).toBe('')
      expect(r8d0659Level(bad)).toBe(0)
      expect(isR8D0659(bad)).toBe(false)
    }
  })

  it('r8d0659Ids 与表键一致', () => {
    expect(r8d0659Ids()).toEqual(Object.keys(R8D0659))
  })

  it('r8d0659Level / isR8D0659 一致', () => {
    for (const key of Object.keys(R8D0659)) expect(r8d0659Level(key)).toBe(r8d0659Of(key)!.level)
    const hit = Object.keys(R8D0659).find((k) => r8d0659Level(k) >= 4)!
    expect(isR8D0659(hit)).toBe(true)
    expect(isR8D0659('nope')).toBe(false)
  })

  it('r8d0659Line 含文字', () => {
    const key = Object.keys(R8D0659)[0]
    expect(r8d0659Line(key)).toContain(r8d0659Of(key)!.text)
  })
})
