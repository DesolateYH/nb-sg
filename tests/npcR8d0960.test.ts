import { describe, it, expect } from 'vitest'
import { R8D0960, r8d0960Of, r8d0960Line, r8d0960Level, isR8D0960, r8d0960Ids } from '../shared/social/npcR8d0960'

describe('NPC 朴实锋', () => {
  it('每人都有朴实锋记录', () => {
    for (const key of Object.keys(R8D0960)) {
      const v = r8d0960Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0960Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0960)[0]
    const v = r8d0960Of(key)!
    v.text = '污染'
    expect(r8d0960Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0960Of(bad)).toBeNull()
      expect(r8d0960Line(bad)).toBe('')
      expect(r8d0960Level(bad)).toBe(0)
      expect(isR8D0960(bad)).toBe(false)
    }
  })

  it('r8d0960Ids 与表键一致', () => {
    expect(r8d0960Ids()).toEqual(Object.keys(R8D0960))
  })

  it('r8d0960Level / isR8D0960 一致', () => {
    for (const key of Object.keys(R8D0960)) expect(r8d0960Level(key)).toBe(r8d0960Of(key)!.level)
    const hit = Object.keys(R8D0960).find((k) => r8d0960Level(k) >= 5)!
    expect(isR8D0960(hit)).toBe(true)
    expect(isR8D0960('nope')).toBe(false)
  })

  it('r8d0960Line 含文字', () => {
    const key = Object.keys(R8D0960)[0]
    expect(r8d0960Line(key)).toContain(r8d0960Of(key)!.text)
  })
})
