import { describe, it, expect } from 'vitest'
import { R8D0099, r8d0099Of, r8d0099Line, r8d0099Level, isR8D0099, r8d0099Ids } from '../shared/social/npcR8d0099'

describe('NPC 机智度', () => {
  it('每人都有机智度记录', () => {
    for (const key of Object.keys(R8D0099)) {
      const v = r8d0099Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0099Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0099)[0]
    const v = r8d0099Of(key)!
    v.text = '污染'
    expect(r8d0099Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0099Of(bad)).toBeNull()
      expect(r8d0099Line(bad)).toBe('')
      expect(r8d0099Level(bad)).toBe(0)
      expect(isR8D0099(bad)).toBe(false)
    }
  })

  it('r8d0099Ids 与表键一致', () => {
    expect(r8d0099Ids()).toEqual(Object.keys(R8D0099))
  })

  it('r8d0099Level / isR8D0099 一致', () => {
    for (const key of Object.keys(R8D0099)) expect(r8d0099Level(key)).toBe(r8d0099Of(key)!.level)
    const hit = Object.keys(R8D0099).find((k) => r8d0099Level(k) >= 4)!
    expect(isR8D0099(hit)).toBe(true)
    expect(isR8D0099('nope')).toBe(false)
  })

  it('r8d0099Line 含文字', () => {
    const key = Object.keys(R8D0099)[0]
    expect(r8d0099Line(key)).toContain(r8d0099Of(key)!.text)
  })
})
