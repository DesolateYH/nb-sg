import { describe, it, expect } from 'vitest'
import { R8D2501, r8d2501Of, r8d2501Line, r8d2501Level, isR8D2501, r8d2501Ids } from '../shared/social/npcR8d2501'

describe('NPC 聪慧锐', () => {
  it('每人都有聪慧锐记录', () => {
    for (const key of Object.keys(R8D2501)) {
      const v = r8d2501Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2501Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2501)[0]
    const v = r8d2501Of(key)!
    v.text = '污染'
    expect(r8d2501Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2501Of(bad)).toBeNull()
      expect(r8d2501Line(bad)).toBe('')
      expect(r8d2501Level(bad)).toBe(0)
      expect(isR8D2501(bad)).toBe(false)
    }
  })

  it('r8d2501Ids 与表键一致', () => {
    expect(r8d2501Ids()).toEqual(Object.keys(R8D2501))
  })

  it('r8d2501Level / isR8D2501 一致', () => {
    for (const key of Object.keys(R8D2501)) expect(r8d2501Level(key)).toBe(r8d2501Of(key)!.level)
    const hit = Object.keys(R8D2501).find((k) => r8d2501Level(k) >= 1)!
    expect(isR8D2501(hit)).toBe(true)
    expect(isR8D2501('nope')).toBe(false)
  })

  it('r8d2501Line 含文字', () => {
    const key = Object.keys(R8D2501)[0]
    expect(r8d2501Line(key)).toContain(r8d2501Of(key)!.text)
  })
})
