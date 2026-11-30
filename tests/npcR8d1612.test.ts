import { describe, it, expect } from 'vitest'
import { R8D1612, r8d1612Of, r8d1612Line, r8d1612Level, isR8D1612, r8d1612Ids } from '../shared/social/npcR8d1612'

describe('NPC 镇定识', () => {
  it('每人都有镇定识记录', () => {
    for (const key of Object.keys(R8D1612)) {
      const v = r8d1612Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1612Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1612)[0]
    const v = r8d1612Of(key)!
    v.text = '污染'
    expect(r8d1612Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1612Of(bad)).toBeNull()
      expect(r8d1612Line(bad)).toBe('')
      expect(r8d1612Level(bad)).toBe(0)
      expect(isR8D1612(bad)).toBe(false)
    }
  })

  it('r8d1612Ids 与表键一致', () => {
    expect(r8d1612Ids()).toEqual(Object.keys(R8D1612))
  })

  it('r8d1612Level / isR8D1612 一致', () => {
    for (const key of Object.keys(R8D1612)) expect(r8d1612Level(key)).toBe(r8d1612Of(key)!.level)
    const hit = Object.keys(R8D1612).find((k) => r8d1612Level(k) >= 2)!
    expect(isR8D1612(hit)).toBe(true)
    expect(isR8D1612('nope')).toBe(false)
  })

  it('r8d1612Line 含文字', () => {
    const key = Object.keys(R8D1612)[0]
    expect(r8d1612Line(key)).toContain(r8d1612Of(key)!.text)
  })
})
