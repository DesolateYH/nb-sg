import { describe, it, expect } from 'vitest'
import { R8D1417, r8d1417Of, r8d1417Line, r8d1417Level, isR8D1417, r8d1417Ids } from '../shared/social/npcR8d1417'

describe('NPC 执着思', () => {
  it('每人都有执着思记录', () => {
    for (const key of Object.keys(R8D1417)) {
      const v = r8d1417Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1417Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1417)[0]
    const v = r8d1417Of(key)!
    v.text = '污染'
    expect(r8d1417Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1417Of(bad)).toBeNull()
      expect(r8d1417Line(bad)).toBe('')
      expect(r8d1417Level(bad)).toBe(0)
      expect(isR8D1417(bad)).toBe(false)
    }
  })

  it('r8d1417Ids 与表键一致', () => {
    expect(r8d1417Ids()).toEqual(Object.keys(R8D1417))
  })

  it('r8d1417Level / isR8D1417 一致', () => {
    for (const key of Object.keys(R8D1417)) expect(r8d1417Level(key)).toBe(r8d1417Of(key)!.level)
    const hit = Object.keys(R8D1417).find((k) => r8d1417Level(k) >= 2)!
    expect(isR8D1417(hit)).toBe(true)
    expect(isR8D1417('nope')).toBe(false)
  })

  it('r8d1417Line 含文字', () => {
    const key = Object.keys(R8D1417)[0]
    expect(r8d1417Line(key)).toContain(r8d1417Of(key)!.text)
  })
})
