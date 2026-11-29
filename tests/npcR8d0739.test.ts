import { describe, it, expect } from 'vitest'
import { R8D0739, r8d0739Of, r8d0739Line, r8d0739Level, isR8D0739, r8d0739Ids } from '../shared/social/npcR8d0739'

describe('NPC 温和骨', () => {
  it('每人都有温和骨记录', () => {
    for (const key of Object.keys(R8D0739)) {
      const v = r8d0739Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0739Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0739)[0]
    const v = r8d0739Of(key)!
    v.text = '污染'
    expect(r8d0739Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0739Of(bad)).toBeNull()
      expect(r8d0739Line(bad)).toBe('')
      expect(r8d0739Level(bad)).toBe(0)
      expect(isR8D0739(bad)).toBe(false)
    }
  })

  it('r8d0739Ids 与表键一致', () => {
    expect(r8d0739Ids()).toEqual(Object.keys(R8D0739))
  })

  it('r8d0739Level / isR8D0739 一致', () => {
    for (const key of Object.keys(R8D0739)) expect(r8d0739Level(key)).toBe(r8d0739Of(key)!.level)
    const hit = Object.keys(R8D0739).find((k) => r8d0739Level(k) >= 4)!
    expect(isR8D0739(hit)).toBe(true)
    expect(isR8D0739('nope')).toBe(false)
  })

  it('r8d0739Line 含文字', () => {
    const key = Object.keys(R8D0739)[0]
    expect(r8d0739Line(key)).toContain(r8d0739Of(key)!.text)
  })
})
