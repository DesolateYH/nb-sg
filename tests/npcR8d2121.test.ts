import { describe, it, expect } from 'vitest'
import { R8D2121, r8d2121Of, r8d2121Line, r8d2121Level, isR8D2121, r8d2121Ids } from '../shared/social/npcR8d2121'

describe('NPC 认真姿', () => {
  it('每人都有认真姿记录', () => {
    for (const key of Object.keys(R8D2121)) {
      const v = r8d2121Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2121Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2121)[0]
    const v = r8d2121Of(key)!
    v.text = '污染'
    expect(r8d2121Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2121Of(bad)).toBeNull()
      expect(r8d2121Line(bad)).toBe('')
      expect(r8d2121Level(bad)).toBe(0)
      expect(isR8D2121(bad)).toBe(false)
    }
  })

  it('r8d2121Ids 与表键一致', () => {
    expect(r8d2121Ids()).toEqual(Object.keys(R8D2121))
  })

  it('r8d2121Level / isR8D2121 一致', () => {
    for (const key of Object.keys(R8D2121)) expect(r8d2121Level(key)).toBe(r8d2121Of(key)!.level)
    const hit = Object.keys(R8D2121).find((k) => r8d2121Level(k) >= 1)!
    expect(isR8D2121(hit)).toBe(true)
    expect(isR8D2121('nope')).toBe(false)
  })

  it('r8d2121Line 含文字', () => {
    const key = Object.keys(R8D2121)[0]
    expect(r8d2121Line(key)).toContain(r8d2121Of(key)!.text)
  })
})
