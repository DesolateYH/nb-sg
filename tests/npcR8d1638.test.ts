import { describe, it, expect } from 'vitest'
import { R8D1638, r8d1638Of, r8d1638Line, r8d1638Level, isR8D1638, r8d1638Ids } from '../shared/social/npcR8d1638'

describe('NPC 和善识', () => {
  it('每人都有和善识记录', () => {
    for (const key of Object.keys(R8D1638)) {
      const v = r8d1638Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1638Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1638)[0]
    const v = r8d1638Of(key)!
    v.text = '污染'
    expect(r8d1638Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1638Of(bad)).toBeNull()
      expect(r8d1638Line(bad)).toBe('')
      expect(r8d1638Level(bad)).toBe(0)
      expect(isR8D1638(bad)).toBe(false)
    }
  })

  it('r8d1638Ids 与表键一致', () => {
    expect(r8d1638Ids()).toEqual(Object.keys(R8D1638))
  })

  it('r8d1638Level / isR8D1638 一致', () => {
    for (const key of Object.keys(R8D1638)) expect(r8d1638Level(key)).toBe(r8d1638Of(key)!.level)
    const hit = Object.keys(R8D1638).find((k) => r8d1638Level(k) >= 3)!
    expect(isR8D1638(hit)).toBe(true)
    expect(isR8D1638('nope')).toBe(false)
  })

  it('r8d1638Line 含文字', () => {
    const key = Object.keys(R8D1638)[0]
    expect(r8d1638Line(key)).toContain(r8d1638Of(key)!.text)
  })
})
