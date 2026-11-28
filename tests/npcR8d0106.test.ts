import { describe, it, expect } from 'vitest'
import { R8D0106, r8d0106Of, r8d0106Line, r8d0106Level, isR8D0106, r8d0106Ids } from '../shared/social/npcR8d0106'

describe('NPC 果敢感', () => {
  it('每人都有果敢感记录', () => {
    for (const key of Object.keys(R8D0106)) {
      const v = r8d0106Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0106Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0106)[0]
    const v = r8d0106Of(key)!
    v.text = '污染'
    expect(r8d0106Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0106Of(bad)).toBeNull()
      expect(r8d0106Line(bad)).toBe('')
      expect(r8d0106Level(bad)).toBe(0)
      expect(isR8D0106(bad)).toBe(false)
    }
  })

  it('r8d0106Ids 与表键一致', () => {
    expect(r8d0106Ids()).toEqual(Object.keys(R8D0106))
  })

  it('r8d0106Level / isR8D0106 一致', () => {
    for (const key of Object.keys(R8D0106)) expect(r8d0106Level(key)).toBe(r8d0106Of(key)!.level)
    const hit = Object.keys(R8D0106).find((k) => r8d0106Level(k) >= 1)!
    expect(isR8D0106(hit)).toBe(true)
    expect(isR8D0106('nope')).toBe(false)
  })

  it('r8d0106Line 含文字', () => {
    const key = Object.keys(R8D0106)[0]
    expect(r8d0106Line(key)).toContain(r8d0106Of(key)!.text)
  })
})
