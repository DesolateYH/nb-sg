import { describe, it, expect } from 'vitest'
import { R8D0245, r8d0245Of, r8d0245Line, r8d0245Level, isR8D0245, r8d0245Ids } from '../shared/social/npcR8d0245'

describe('NPC 警觉性', () => {
  it('每人都有警觉性记录', () => {
    for (const key of Object.keys(R8D0245)) {
      const v = r8d0245Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0245Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0245)[0]
    const v = r8d0245Of(key)!
    v.text = '污染'
    expect(r8d0245Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0245Of(bad)).toBeNull()
      expect(r8d0245Line(bad)).toBe('')
      expect(r8d0245Level(bad)).toBe(0)
      expect(isR8D0245(bad)).toBe(false)
    }
  })

  it('r8d0245Ids 与表键一致', () => {
    expect(r8d0245Ids()).toEqual(Object.keys(R8D0245))
  })

  it('r8d0245Level / isR8D0245 一致', () => {
    for (const key of Object.keys(R8D0245)) expect(r8d0245Level(key)).toBe(r8d0245Of(key)!.level)
    const hit = Object.keys(R8D0245).find((k) => r8d0245Level(k) >= 5)!
    expect(isR8D0245(hit)).toBe(true)
    expect(isR8D0245('nope')).toBe(false)
  })

  it('r8d0245Line 含文字', () => {
    const key = Object.keys(R8D0245)[0]
    expect(r8d0245Line(key)).toContain(r8d0245Of(key)!.text)
  })
})
