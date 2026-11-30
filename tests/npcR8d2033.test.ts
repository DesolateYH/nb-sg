import { describe, it, expect } from 'vitest'
import { R8D2033, r8d2033Of, r8d2033Line, r8d2033Level, isR8D2033, r8d2033Ids } from '../shared/social/npcR8d2033'

describe('NPC 开朗风', () => {
  it('每人都有开朗风记录', () => {
    for (const key of Object.keys(R8D2033)) {
      const v = r8d2033Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2033Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2033)[0]
    const v = r8d2033Of(key)!
    v.text = '污染'
    expect(r8d2033Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2033Of(bad)).toBeNull()
      expect(r8d2033Line(bad)).toBe('')
      expect(r8d2033Level(bad)).toBe(0)
      expect(isR8D2033(bad)).toBe(false)
    }
  })

  it('r8d2033Ids 与表键一致', () => {
    expect(r8d2033Ids()).toEqual(Object.keys(R8D2033))
  })

  it('r8d2033Level / isR8D2033 一致', () => {
    for (const key of Object.keys(R8D2033)) expect(r8d2033Level(key)).toBe(r8d2033Of(key)!.level)
    const hit = Object.keys(R8D2033).find((k) => r8d2033Level(k) >= 3)!
    expect(isR8D2033(hit)).toBe(true)
    expect(isR8D2033('nope')).toBe(false)
  })

  it('r8d2033Line 含文字', () => {
    const key = Object.keys(R8D2033)[0]
    expect(r8d2033Line(key)).toContain(r8d2033Of(key)!.text)
  })
})
