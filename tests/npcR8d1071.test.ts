import { describe, it, expect } from 'vitest'
import { R8D1071, r8d1071Of, r8d1071Line, r8d1071Level, isR8D1071, r8d1071Ids } from '../shared/social/npcR8d1071'

describe('NPC 大胆志', () => {
  it('每人都有大胆志记录', () => {
    for (const key of Object.keys(R8D1071)) {
      const v = r8d1071Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1071Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1071)[0]
    const v = r8d1071Of(key)!
    v.text = '污染'
    expect(r8d1071Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1071Of(bad)).toBeNull()
      expect(r8d1071Line(bad)).toBe('')
      expect(r8d1071Level(bad)).toBe(0)
      expect(isR8D1071(bad)).toBe(false)
    }
  })

  it('r8d1071Ids 与表键一致', () => {
    expect(r8d1071Ids()).toEqual(Object.keys(R8D1071))
  })

  it('r8d1071Level / isR8D1071 一致', () => {
    for (const key of Object.keys(R8D1071)) expect(r8d1071Level(key)).toBe(r8d1071Of(key)!.level)
    const hit = Object.keys(R8D1071).find((k) => r8d1071Level(k) >= 1)!
    expect(isR8D1071(hit)).toBe(true)
    expect(isR8D1071('nope')).toBe(false)
  })

  it('r8d1071Line 含文字', () => {
    const key = Object.keys(R8D1071)[0]
    expect(r8d1071Line(key)).toContain(r8d1071Of(key)!.text)
  })
})
