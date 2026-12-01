import { describe, it, expect } from 'vitest'
import { R8D2503, r8d2503Of, r8d2503Line, r8d2503Level, isR8D2503, r8d2503Ids } from '../shared/social/npcR8d2503'

describe('NPC 机敏锐', () => {
  it('每人都有机敏锐记录', () => {
    for (const key of Object.keys(R8D2503)) {
      const v = r8d2503Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2503Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2503)[0]
    const v = r8d2503Of(key)!
    v.text = '污染'
    expect(r8d2503Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2503Of(bad)).toBeNull()
      expect(r8d2503Line(bad)).toBe('')
      expect(r8d2503Level(bad)).toBe(0)
      expect(isR8D2503(bad)).toBe(false)
    }
  })

  it('r8d2503Ids 与表键一致', () => {
    expect(r8d2503Ids()).toEqual(Object.keys(R8D2503))
  })

  it('r8d2503Level / isR8D2503 一致', () => {
    for (const key of Object.keys(R8D2503)) expect(r8d2503Level(key)).toBe(r8d2503Of(key)!.level)
    const hit = Object.keys(R8D2503).find((k) => r8d2503Level(k) >= 3)!
    expect(isR8D2503(hit)).toBe(true)
    expect(isR8D2503('nope')).toBe(false)
  })

  it('r8d2503Line 含文字', () => {
    const key = Object.keys(R8D2503)[0]
    expect(r8d2503Line(key)).toContain(r8d2503Of(key)!.text)
  })
})
