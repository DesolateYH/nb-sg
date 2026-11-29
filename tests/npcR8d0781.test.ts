import { describe, it, expect } from 'vitest'
import { R8D0781, r8d0781Of, r8d0781Line, r8d0781Level, isR8D0781, r8d0781Ids } from '../shared/social/npcR8d0781'

describe('NPC 体贴骨', () => {
  it('每人都有体贴骨记录', () => {
    for (const key of Object.keys(R8D0781)) {
      const v = r8d0781Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0781Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0781)[0]
    const v = r8d0781Of(key)!
    v.text = '污染'
    expect(r8d0781Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0781Of(bad)).toBeNull()
      expect(r8d0781Line(bad)).toBe('')
      expect(r8d0781Level(bad)).toBe(0)
      expect(isR8D0781(bad)).toBe(false)
    }
  })

  it('r8d0781Ids 与表键一致', () => {
    expect(r8d0781Ids()).toEqual(Object.keys(R8D0781))
  })

  it('r8d0781Level / isR8D0781 一致', () => {
    for (const key of Object.keys(R8D0781)) expect(r8d0781Level(key)).toBe(r8d0781Of(key)!.level)
    const hit = Object.keys(R8D0781).find((k) => r8d0781Level(k) >= 1)!
    expect(isR8D0781(hit)).toBe(true)
    expect(isR8D0781('nope')).toBe(false)
  })

  it('r8d0781Line 含文字', () => {
    const key = Object.keys(R8D0781)[0]
    expect(r8d0781Line(key)).toContain(r8d0781Of(key)!.text)
  })
})
