import { describe, it, expect } from 'vitest'
import { R8D2739, r8d2739Of, r8d2739Line, r8d2739Level, isR8D2739, r8d2739Ids } from '../shared/social/npcR8d2739'

describe('NPC 温和朗', () => {
  it('每人都有温和朗记录', () => {
    for (const key of Object.keys(R8D2739)) {
      const v = r8d2739Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2739Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2739)[0]
    const v = r8d2739Of(key)!
    v.text = '污染'
    expect(r8d2739Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2739Of(bad)).toBeNull()
      expect(r8d2739Line(bad)).toBe('')
      expect(r8d2739Level(bad)).toBe(0)
      expect(isR8D2739(bad)).toBe(false)
    }
  })

  it('r8d2739Ids 与表键一致', () => {
    expect(r8d2739Ids()).toEqual(Object.keys(R8D2739))
  })

  it('r8d2739Level / isR8D2739 一致', () => {
    for (const key of Object.keys(R8D2739)) expect(r8d2739Level(key)).toBe(r8d2739Of(key)!.level)
    const hit = Object.keys(R8D2739).find((k) => r8d2739Level(k) >= 4)!
    expect(isR8D2739(hit)).toBe(true)
    expect(isR8D2739('nope')).toBe(false)
  })

  it('r8d2739Line 含文字', () => {
    const key = Object.keys(R8D2739)[0]
    expect(r8d2739Line(key)).toContain(r8d2739Of(key)!.text)
  })
})
