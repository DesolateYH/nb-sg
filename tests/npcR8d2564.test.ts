import { describe, it, expect } from 'vitest'
import { R8D2564, r8d2564Of, r8d2564Line, r8d2564Level, isR8D2564, r8d2564Ids } from '../shared/social/npcR8d2564'

describe('NPC 滑稽锐', () => {
  it('每人都有滑稽锐记录', () => {
    for (const key of Object.keys(R8D2564)) {
      const v = r8d2564Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2564Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2564)[0]
    const v = r8d2564Of(key)!
    v.text = '污染'
    expect(r8d2564Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2564Of(bad)).toBeNull()
      expect(r8d2564Line(bad)).toBe('')
      expect(r8d2564Level(bad)).toBe(0)
      expect(isR8D2564(bad)).toBe(false)
    }
  })

  it('r8d2564Ids 与表键一致', () => {
    expect(r8d2564Ids()).toEqual(Object.keys(R8D2564))
  })

  it('r8d2564Level / isR8D2564 一致', () => {
    for (const key of Object.keys(R8D2564)) expect(r8d2564Level(key)).toBe(r8d2564Of(key)!.level)
    const hit = Object.keys(R8D2564).find((k) => r8d2564Level(k) >= 4)!
    expect(isR8D2564(hit)).toBe(true)
    expect(isR8D2564('nope')).toBe(false)
  })

  it('r8d2564Line 含文字', () => {
    const key = Object.keys(R8D2564)[0]
    expect(r8d2564Line(key)).toContain(r8d2564Of(key)!.text)
  })
})
