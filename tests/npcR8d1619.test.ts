import { describe, it, expect } from 'vitest'
import { R8D1619, r8d1619Of, r8d1619Line, r8d1619Level, isR8D1619, r8d1619Ids } from '../shared/social/npcR8d1619'

describe('NPC 勤快识', () => {
  it('每人都有勤快识记录', () => {
    for (const key of Object.keys(R8D1619)) {
      const v = r8d1619Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1619Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1619)[0]
    const v = r8d1619Of(key)!
    v.text = '污染'
    expect(r8d1619Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1619Of(bad)).toBeNull()
      expect(r8d1619Line(bad)).toBe('')
      expect(r8d1619Level(bad)).toBe(0)
      expect(isR8D1619(bad)).toBe(false)
    }
  })

  it('r8d1619Ids 与表键一致', () => {
    expect(r8d1619Ids()).toEqual(Object.keys(R8D1619))
  })

  it('r8d1619Level / isR8D1619 一致', () => {
    for (const key of Object.keys(R8D1619)) expect(r8d1619Level(key)).toBe(r8d1619Of(key)!.level)
    const hit = Object.keys(R8D1619).find((k) => r8d1619Level(k) >= 4)!
    expect(isR8D1619(hit)).toBe(true)
    expect(isR8D1619('nope')).toBe(false)
  })

  it('r8d1619Line 含文字', () => {
    const key = Object.keys(R8D1619)[0]
    expect(r8d1619Line(key)).toContain(r8d1619Of(key)!.text)
  })
})
