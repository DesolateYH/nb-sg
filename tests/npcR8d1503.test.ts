import { describe, it, expect } from 'vitest'
import { R8D1503, r8d1503Of, r8d1503Line, r8d1503Level, isR8D1503, r8d1503Ids } from '../shared/social/npcR8d1503'

describe('NPC 机敏见', () => {
  it('每人都有机敏见记录', () => {
    for (const key of Object.keys(R8D1503)) {
      const v = r8d1503Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1503Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1503)[0]
    const v = r8d1503Of(key)!
    v.text = '污染'
    expect(r8d1503Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1503Of(bad)).toBeNull()
      expect(r8d1503Line(bad)).toBe('')
      expect(r8d1503Level(bad)).toBe(0)
      expect(isR8D1503(bad)).toBe(false)
    }
  })

  it('r8d1503Ids 与表键一致', () => {
    expect(r8d1503Ids()).toEqual(Object.keys(R8D1503))
  })

  it('r8d1503Level / isR8D1503 一致', () => {
    for (const key of Object.keys(R8D1503)) expect(r8d1503Level(key)).toBe(r8d1503Of(key)!.level)
    const hit = Object.keys(R8D1503).find((k) => r8d1503Level(k) >= 3)!
    expect(isR8D1503(hit)).toBe(true)
    expect(isR8D1503('nope')).toBe(false)
  })

  it('r8d1503Line 含文字', () => {
    const key = Object.keys(R8D1503)[0]
    expect(r8d1503Line(key)).toContain(r8d1503Of(key)!.text)
  })
})
