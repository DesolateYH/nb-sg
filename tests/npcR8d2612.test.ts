import { describe, it, expect } from 'vitest'
import { R8D2612, r8d2612Of, r8d2612Line, r8d2612Level, isR8D2612, r8d2612Ids } from '../shared/social/npcR8d2612'

describe('NPC 镇定韧', () => {
  it('每人都有镇定韧记录', () => {
    for (const key of Object.keys(R8D2612)) {
      const v = r8d2612Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2612Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2612)[0]
    const v = r8d2612Of(key)!
    v.text = '污染'
    expect(r8d2612Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2612Of(bad)).toBeNull()
      expect(r8d2612Line(bad)).toBe('')
      expect(r8d2612Level(bad)).toBe(0)
      expect(isR8D2612(bad)).toBe(false)
    }
  })

  it('r8d2612Ids 与表键一致', () => {
    expect(r8d2612Ids()).toEqual(Object.keys(R8D2612))
  })

  it('r8d2612Level / isR8D2612 一致', () => {
    for (const key of Object.keys(R8D2612)) expect(r8d2612Level(key)).toBe(r8d2612Of(key)!.level)
    const hit = Object.keys(R8D2612).find((k) => r8d2612Level(k) >= 2)!
    expect(isR8D2612(hit)).toBe(true)
    expect(isR8D2612('nope')).toBe(false)
  })

  it('r8d2612Line 含文字', () => {
    const key = Object.keys(R8D2612)[0]
    expect(r8d2612Line(key)).toContain(r8d2612Of(key)!.text)
  })
})
