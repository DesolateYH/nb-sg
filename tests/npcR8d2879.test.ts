import { describe, it, expect } from 'vitest'
import { R8D2879, r8d2879Of, r8d2879Line, r8d2879Level, isR8D2879, r8d2879Ids } from '../shared/social/npcR8d2879'

describe('NPC 细腻肃', () => {
  it('每人都有细腻肃记录', () => {
    for (const key of Object.keys(R8D2879)) {
      const v = r8d2879Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2879Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2879)[0]
    const v = r8d2879Of(key)!
    v.text = '污染'
    expect(r8d2879Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2879Of(bad)).toBeNull()
      expect(r8d2879Line(bad)).toBe('')
      expect(r8d2879Level(bad)).toBe(0)
      expect(isR8D2879(bad)).toBe(false)
    }
  })

  it('r8d2879Ids 与表键一致', () => {
    expect(r8d2879Ids()).toEqual(Object.keys(R8D2879))
  })

  it('r8d2879Level / isR8D2879 一致', () => {
    for (const key of Object.keys(R8D2879)) expect(r8d2879Level(key)).toBe(r8d2879Of(key)!.level)
    const hit = Object.keys(R8D2879).find((k) => r8d2879Level(k) >= 4)!
    expect(isR8D2879(hit)).toBe(true)
    expect(isR8D2879('nope')).toBe(false)
  })

  it('r8d2879Line 含文字', () => {
    const key = Object.keys(R8D2879)[0]
    expect(r8d2879Line(key)).toContain(r8d2879Of(key)!.text)
  })
})
