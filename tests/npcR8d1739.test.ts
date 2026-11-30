import { describe, it, expect } from 'vitest'
import { R8D1739, r8d1739Of, r8d1739Line, r8d1739Level, isR8D1739, r8d1739Ids } from '../shared/social/npcR8d1739'

describe('NPC 温和品', () => {
  it('每人都有温和品记录', () => {
    for (const key of Object.keys(R8D1739)) {
      const v = r8d1739Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1739Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1739)[0]
    const v = r8d1739Of(key)!
    v.text = '污染'
    expect(r8d1739Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1739Of(bad)).toBeNull()
      expect(r8d1739Line(bad)).toBe('')
      expect(r8d1739Level(bad)).toBe(0)
      expect(isR8D1739(bad)).toBe(false)
    }
  })

  it('r8d1739Ids 与表键一致', () => {
    expect(r8d1739Ids()).toEqual(Object.keys(R8D1739))
  })

  it('r8d1739Level / isR8D1739 一致', () => {
    for (const key of Object.keys(R8D1739)) expect(r8d1739Level(key)).toBe(r8d1739Of(key)!.level)
    const hit = Object.keys(R8D1739).find((k) => r8d1739Level(k) >= 4)!
    expect(isR8D1739(hit)).toBe(true)
    expect(isR8D1739('nope')).toBe(false)
  })

  it('r8d1739Line 含文字', () => {
    const key = Object.keys(R8D1739)[0]
    expect(r8d1739Line(key)).toContain(r8d1739Of(key)!.text)
  })
})
