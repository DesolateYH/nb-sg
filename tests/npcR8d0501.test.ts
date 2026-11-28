import { describe, it, expect } from 'vitest'
import { R8D0501, r8d0501Of, r8d0501Line, r8d0501Level, isR8D0501, r8d0501Ids } from '../shared/social/npcR8d0501'

describe('NPC 聪慧神', () => {
  it('每人都有聪慧神记录', () => {
    for (const key of Object.keys(R8D0501)) {
      const v = r8d0501Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0501Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0501)[0]
    const v = r8d0501Of(key)!
    v.text = '污染'
    expect(r8d0501Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0501Of(bad)).toBeNull()
      expect(r8d0501Line(bad)).toBe('')
      expect(r8d0501Level(bad)).toBe(0)
      expect(isR8D0501(bad)).toBe(false)
    }
  })

  it('r8d0501Ids 与表键一致', () => {
    expect(r8d0501Ids()).toEqual(Object.keys(R8D0501))
  })

  it('r8d0501Level / isR8D0501 一致', () => {
    for (const key of Object.keys(R8D0501)) expect(r8d0501Level(key)).toBe(r8d0501Of(key)!.level)
    const hit = Object.keys(R8D0501).find((k) => r8d0501Level(k) >= 1)!
    expect(isR8D0501(hit)).toBe(true)
    expect(isR8D0501('nope')).toBe(false)
  })

  it('r8d0501Line 含文字', () => {
    const key = Object.keys(R8D0501)[0]
    expect(r8d0501Line(key)).toContain(r8d0501Of(key)!.text)
  })
})
