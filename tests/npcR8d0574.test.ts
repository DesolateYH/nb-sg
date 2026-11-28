import { describe, it, expect } from 'vitest'
import { R8D0574, r8d0574Of, r8d0574Line, r8d0574Level, isR8D0574, r8d0574Ids } from '../shared/social/npcR8d0574'

describe('NPC 粗犷神', () => {
  it('每人都有粗犷神记录', () => {
    for (const key of Object.keys(R8D0574)) {
      const v = r8d0574Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0574Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0574)[0]
    const v = r8d0574Of(key)!
    v.text = '污染'
    expect(r8d0574Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0574Of(bad)).toBeNull()
      expect(r8d0574Line(bad)).toBe('')
      expect(r8d0574Level(bad)).toBe(0)
      expect(isR8D0574(bad)).toBe(false)
    }
  })

  it('r8d0574Ids 与表键一致', () => {
    expect(r8d0574Ids()).toEqual(Object.keys(R8D0574))
  })

  it('r8d0574Level / isR8D0574 一致', () => {
    for (const key of Object.keys(R8D0574)) expect(r8d0574Level(key)).toBe(r8d0574Of(key)!.level)
    const hit = Object.keys(R8D0574).find((k) => r8d0574Level(k) >= 4)!
    expect(isR8D0574(hit)).toBe(true)
    expect(isR8D0574('nope')).toBe(false)
  })

  it('r8d0574Line 含文字', () => {
    const key = Object.keys(R8D0574)[0]
    expect(r8d0574Line(key)).toContain(r8d0574Of(key)!.text)
  })
})
