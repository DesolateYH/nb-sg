import { describe, it, expect } from 'vitest'
import { R8D0281, r8d0281Of, r8d0281Line, r8d0281Level, isR8D0281, r8d0281Ids } from '../shared/social/npcR8d0281'

describe('NPC 体贴性', () => {
  it('每人都有体贴性记录', () => {
    for (const key of Object.keys(R8D0281)) {
      const v = r8d0281Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0281Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0281)[0]
    const v = r8d0281Of(key)!
    v.text = '污染'
    expect(r8d0281Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0281Of(bad)).toBeNull()
      expect(r8d0281Line(bad)).toBe('')
      expect(r8d0281Level(bad)).toBe(0)
      expect(isR8D0281(bad)).toBe(false)
    }
  })

  it('r8d0281Ids 与表键一致', () => {
    expect(r8d0281Ids()).toEqual(Object.keys(R8D0281))
  })

  it('r8d0281Level / isR8D0281 一致', () => {
    for (const key of Object.keys(R8D0281)) expect(r8d0281Level(key)).toBe(r8d0281Of(key)!.level)
    const hit = Object.keys(R8D0281).find((k) => r8d0281Level(k) >= 1)!
    expect(isR8D0281(hit)).toBe(true)
    expect(isR8D0281('nope')).toBe(false)
  })

  it('r8d0281Line 含文字', () => {
    const key = Object.keys(R8D0281)[0]
    expect(r8d0281Line(key)).toContain(r8d0281Of(key)!.text)
  })
})
