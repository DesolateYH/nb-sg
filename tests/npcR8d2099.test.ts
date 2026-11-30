import { describe, it, expect } from 'vitest'
import { R8D2099, r8d2099Of, r8d2099Line, r8d2099Level, isR8D2099, r8d2099Ids } from '../shared/social/npcR8d2099'

describe('NPC 机智风', () => {
  it('每人都有机智风记录', () => {
    for (const key of Object.keys(R8D2099)) {
      const v = r8d2099Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2099Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2099)[0]
    const v = r8d2099Of(key)!
    v.text = '污染'
    expect(r8d2099Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2099Of(bad)).toBeNull()
      expect(r8d2099Line(bad)).toBe('')
      expect(r8d2099Level(bad)).toBe(0)
      expect(isR8D2099(bad)).toBe(false)
    }
  })

  it('r8d2099Ids 与表键一致', () => {
    expect(r8d2099Ids()).toEqual(Object.keys(R8D2099))
  })

  it('r8d2099Level / isR8D2099 一致', () => {
    for (const key of Object.keys(R8D2099)) expect(r8d2099Level(key)).toBe(r8d2099Of(key)!.level)
    const hit = Object.keys(R8D2099).find((k) => r8d2099Level(k) >= 4)!
    expect(isR8D2099(hit)).toBe(true)
    expect(isR8D2099('nope')).toBe(false)
  })

  it('r8d2099Line 含文字', () => {
    const key = Object.keys(R8D2099)[0]
    expect(r8d2099Line(key)).toContain(r8d2099Of(key)!.text)
  })
})
