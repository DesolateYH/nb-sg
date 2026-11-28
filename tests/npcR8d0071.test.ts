import { describe, it, expect } from 'vitest'
import { R8D0071, r8d0071Of, r8d0071Line, r8d0071Level, isR8D0071, r8d0071Ids } from '../shared/social/npcR8d0071'

describe('NPC 大胆度', () => {
  it('每人都有大胆度记录', () => {
    for (const key of Object.keys(R8D0071)) {
      const v = r8d0071Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0071Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0071)[0]
    const v = r8d0071Of(key)!
    v.text = '污染'
    expect(r8d0071Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0071Of(bad)).toBeNull()
      expect(r8d0071Line(bad)).toBe('')
      expect(r8d0071Level(bad)).toBe(0)
      expect(isR8D0071(bad)).toBe(false)
    }
  })

  it('r8d0071Ids 与表键一致', () => {
    expect(r8d0071Ids()).toEqual(Object.keys(R8D0071))
  })

  it('r8d0071Level / isR8D0071 一致', () => {
    for (const key of Object.keys(R8D0071)) expect(r8d0071Level(key)).toBe(r8d0071Of(key)!.level)
    const hit = Object.keys(R8D0071).find((k) => r8d0071Level(k) >= 1)!
    expect(isR8D0071(hit)).toBe(true)
    expect(isR8D0071('nope')).toBe(false)
  })

  it('r8d0071Line 含文字', () => {
    const key = Object.keys(R8D0071)[0]
    expect(r8d0071Line(key)).toContain(r8d0071Of(key)!.text)
  })
})
