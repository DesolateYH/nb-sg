import { describe, it, expect } from 'vitest'
import { R8D0121, r8d0121Of, r8d0121Line, r8d0121Level, isR8D0121, r8d0121Ids } from '../shared/social/npcR8d0121'

describe('NPC 认真感', () => {
  it('每人都有认真感记录', () => {
    for (const key of Object.keys(R8D0121)) {
      const v = r8d0121Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0121Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0121)[0]
    const v = r8d0121Of(key)!
    v.text = '污染'
    expect(r8d0121Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0121Of(bad)).toBeNull()
      expect(r8d0121Line(bad)).toBe('')
      expect(r8d0121Level(bad)).toBe(0)
      expect(isR8D0121(bad)).toBe(false)
    }
  })

  it('r8d0121Ids 与表键一致', () => {
    expect(r8d0121Ids()).toEqual(Object.keys(R8D0121))
  })

  it('r8d0121Level / isR8D0121 一致', () => {
    for (const key of Object.keys(R8D0121)) expect(r8d0121Level(key)).toBe(r8d0121Of(key)!.level)
    const hit = Object.keys(R8D0121).find((k) => r8d0121Level(k) >= 1)!
    expect(isR8D0121(hit)).toBe(true)
    expect(isR8D0121('nope')).toBe(false)
  })

  it('r8d0121Line 含文字', () => {
    const key = Object.keys(R8D0121)[0]
    expect(r8d0121Line(key)).toContain(r8d0121Of(key)!.text)
  })
})
