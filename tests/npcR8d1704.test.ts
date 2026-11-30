import { describe, it, expect } from 'vitest'
import { R8D1704, r8d1704Of, r8d1704Line, r8d1704Level, isR8D1704, r8d1704Ids } from '../shared/social/npcR8d1704'

describe('NPC 伶俐品', () => {
  it('每人都有伶俐品记录', () => {
    for (const key of Object.keys(R8D1704)) {
      const v = r8d1704Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1704Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1704)[0]
    const v = r8d1704Of(key)!
    v.text = '污染'
    expect(r8d1704Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1704Of(bad)).toBeNull()
      expect(r8d1704Line(bad)).toBe('')
      expect(r8d1704Level(bad)).toBe(0)
      expect(isR8D1704(bad)).toBe(false)
    }
  })

  it('r8d1704Ids 与表键一致', () => {
    expect(r8d1704Ids()).toEqual(Object.keys(R8D1704))
  })

  it('r8d1704Level / isR8D1704 一致', () => {
    for (const key of Object.keys(R8D1704)) expect(r8d1704Level(key)).toBe(r8d1704Of(key)!.level)
    const hit = Object.keys(R8D1704).find((k) => r8d1704Level(k) >= 4)!
    expect(isR8D1704(hit)).toBe(true)
    expect(isR8D1704('nope')).toBe(false)
  })

  it('r8d1704Line 含文字', () => {
    const key = Object.keys(R8D1704)[0]
    expect(r8d1704Line(key)).toContain(r8d1704Of(key)!.text)
  })
})
