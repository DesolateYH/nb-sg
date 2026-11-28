import { describe, it, expect } from 'vitest'
import { R8D0010, r8d0010Of, r8d0010Line, r8d0010Level, isR8D0010, r8d0010Ids } from '../shared/social/npcR8d0010'

describe('NPC 冷静度', () => {
  it('每人都有冷静度记录', () => {
    for (const key of Object.keys(R8D0010)) {
      const v = r8d0010Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0010Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0010)[0]
    const v = r8d0010Of(key)!
    v.text = '污染'
    expect(r8d0010Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0010Of(bad)).toBeNull()
      expect(r8d0010Line(bad)).toBe('')
      expect(r8d0010Level(bad)).toBe(0)
      expect(isR8D0010(bad)).toBe(false)
    }
  })

  it('r8d0010Ids 与表键一致', () => {
    expect(r8d0010Ids()).toEqual(Object.keys(R8D0010))
  })

  it('r8d0010Level / isR8D0010 一致', () => {
    for (const key of Object.keys(R8D0010)) expect(r8d0010Level(key)).toBe(r8d0010Of(key)!.level)
    const hit = Object.keys(R8D0010).find((k) => r8d0010Level(k) >= 5)!
    expect(isR8D0010(hit)).toBe(true)
    expect(isR8D0010('nope')).toBe(false)
  })

  it('r8d0010Line 含文字', () => {
    const key = Object.keys(R8D0010)[0]
    expect(r8d0010Line(key)).toContain(r8d0010Of(key)!.text)
  })
})
