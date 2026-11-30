import { describe, it, expect } from 'vitest'
import { R8D1879, r8d1879Of, r8d1879Line, r8d1879Level, isR8D1879, r8d1879Ids } from '../shared/social/npcR8d1879'

describe('NPC 细腻格', () => {
  it('每人都有细腻格记录', () => {
    for (const key of Object.keys(R8D1879)) {
      const v = r8d1879Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1879Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1879)[0]
    const v = r8d1879Of(key)!
    v.text = '污染'
    expect(r8d1879Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1879Of(bad)).toBeNull()
      expect(r8d1879Line(bad)).toBe('')
      expect(r8d1879Level(bad)).toBe(0)
      expect(isR8D1879(bad)).toBe(false)
    }
  })

  it('r8d1879Ids 与表键一致', () => {
    expect(r8d1879Ids()).toEqual(Object.keys(R8D1879))
  })

  it('r8d1879Level / isR8D1879 一致', () => {
    for (const key of Object.keys(R8D1879)) expect(r8d1879Level(key)).toBe(r8d1879Of(key)!.level)
    const hit = Object.keys(R8D1879).find((k) => r8d1879Level(k) >= 4)!
    expect(isR8D1879(hit)).toBe(true)
    expect(isR8D1879('nope')).toBe(false)
  })

  it('r8d1879Line 含文字', () => {
    const key = Object.keys(R8D1879)[0]
    expect(r8d1879Line(key)).toContain(r8d1879Of(key)!.text)
  })
})
