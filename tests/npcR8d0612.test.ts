import { describe, it, expect } from 'vitest'
import { R8D0612, r8d0612Of, r8d0612Line, r8d0612Level, isR8D0612, r8d0612Ids } from '../shared/social/npcR8d0612'

describe('NPC 镇定韵', () => {
  it('每人都有镇定韵记录', () => {
    for (const key of Object.keys(R8D0612)) {
      const v = r8d0612Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0612Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0612)[0]
    const v = r8d0612Of(key)!
    v.text = '污染'
    expect(r8d0612Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0612Of(bad)).toBeNull()
      expect(r8d0612Line(bad)).toBe('')
      expect(r8d0612Level(bad)).toBe(0)
      expect(isR8D0612(bad)).toBe(false)
    }
  })

  it('r8d0612Ids 与表键一致', () => {
    expect(r8d0612Ids()).toEqual(Object.keys(R8D0612))
  })

  it('r8d0612Level / isR8D0612 一致', () => {
    for (const key of Object.keys(R8D0612)) expect(r8d0612Level(key)).toBe(r8d0612Of(key)!.level)
    const hit = Object.keys(R8D0612).find((k) => r8d0612Level(k) >= 2)!
    expect(isR8D0612(hit)).toBe(true)
    expect(isR8D0612('nope')).toBe(false)
  })

  it('r8d0612Line 含文字', () => {
    const key = Object.keys(R8D0612)[0]
    expect(r8d0612Line(key)).toContain(r8d0612Of(key)!.text)
  })
})
