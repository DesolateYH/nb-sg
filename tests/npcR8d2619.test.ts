import { describe, it, expect } from 'vitest'
import { R8D2619, r8d2619Of, r8d2619Line, r8d2619Level, isR8D2619, r8d2619Ids } from '../shared/social/npcR8d2619'

describe('NPC 勤快韧', () => {
  it('每人都有勤快韧记录', () => {
    for (const key of Object.keys(R8D2619)) {
      const v = r8d2619Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2619Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2619)[0]
    const v = r8d2619Of(key)!
    v.text = '污染'
    expect(r8d2619Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2619Of(bad)).toBeNull()
      expect(r8d2619Line(bad)).toBe('')
      expect(r8d2619Level(bad)).toBe(0)
      expect(isR8D2619(bad)).toBe(false)
    }
  })

  it('r8d2619Ids 与表键一致', () => {
    expect(r8d2619Ids()).toEqual(Object.keys(R8D2619))
  })

  it('r8d2619Level / isR8D2619 一致', () => {
    for (const key of Object.keys(R8D2619)) expect(r8d2619Level(key)).toBe(r8d2619Of(key)!.level)
    const hit = Object.keys(R8D2619).find((k) => r8d2619Level(k) >= 4)!
    expect(isR8D2619(hit)).toBe(true)
    expect(isR8D2619('nope')).toBe(false)
  })

  it('r8d2619Line 含文字', () => {
    const key = Object.keys(R8D2619)[0]
    expect(r8d2619Line(key)).toContain(r8d2619Of(key)!.text)
  })
})
