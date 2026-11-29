import { describe, it, expect } from 'vitest'
import { R8D0879, r8d0879Of, r8d0879Line, r8d0879Level, isR8D0879, r8d0879Ids } from '../shared/social/npcR8d0879'

describe('NPC 细腻胆', () => {
  it('每人都有细腻胆记录', () => {
    for (const key of Object.keys(R8D0879)) {
      const v = r8d0879Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0879Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0879)[0]
    const v = r8d0879Of(key)!
    v.text = '污染'
    expect(r8d0879Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0879Of(bad)).toBeNull()
      expect(r8d0879Line(bad)).toBe('')
      expect(r8d0879Level(bad)).toBe(0)
      expect(isR8D0879(bad)).toBe(false)
    }
  })

  it('r8d0879Ids 与表键一致', () => {
    expect(r8d0879Ids()).toEqual(Object.keys(R8D0879))
  })

  it('r8d0879Level / isR8D0879 一致', () => {
    for (const key of Object.keys(R8D0879)) expect(r8d0879Level(key)).toBe(r8d0879Of(key)!.level)
    const hit = Object.keys(R8D0879).find((k) => r8d0879Level(k) >= 4)!
    expect(isR8D0879(hit)).toBe(true)
    expect(isR8D0879('nope')).toBe(false)
  })

  it('r8d0879Line 含文字', () => {
    const key = Object.keys(R8D0879)[0]
    expect(r8d0879Line(key)).toContain(r8d0879Of(key)!.text)
  })
})
