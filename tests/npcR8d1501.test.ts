import { describe, it, expect } from 'vitest'
import { R8D1501, r8d1501Of, r8d1501Line, r8d1501Level, isR8D1501, r8d1501Ids } from '../shared/social/npcR8d1501'

describe('NPC 聪慧见', () => {
  it('每人都有聪慧见记录', () => {
    for (const key of Object.keys(R8D1501)) {
      const v = r8d1501Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1501Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1501)[0]
    const v = r8d1501Of(key)!
    v.text = '污染'
    expect(r8d1501Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1501Of(bad)).toBeNull()
      expect(r8d1501Line(bad)).toBe('')
      expect(r8d1501Level(bad)).toBe(0)
      expect(isR8D1501(bad)).toBe(false)
    }
  })

  it('r8d1501Ids 与表键一致', () => {
    expect(r8d1501Ids()).toEqual(Object.keys(R8D1501))
  })

  it('r8d1501Level / isR8D1501 一致', () => {
    for (const key of Object.keys(R8D1501)) expect(r8d1501Level(key)).toBe(r8d1501Of(key)!.level)
    const hit = Object.keys(R8D1501).find((k) => r8d1501Level(k) >= 1)!
    expect(isR8D1501(hit)).toBe(true)
    expect(isR8D1501('nope')).toBe(false)
  })

  it('r8d1501Line 含文字', () => {
    const key = Object.keys(R8D1501)[0]
    expect(r8d1501Line(key)).toContain(r8d1501Of(key)!.text)
  })
})
