import { describe, it, expect } from 'vitest'
import { R8D0857, r8d0857Of, r8d0857Line, r8d0857Level, isR8D0857, r8d0857Ids } from '../shared/social/npcR8d0857'

describe('NPC 慈悲胆', () => {
  it('每人都有慈悲胆记录', () => {
    for (const key of Object.keys(R8D0857)) {
      const v = r8d0857Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0857Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0857)[0]
    const v = r8d0857Of(key)!
    v.text = '污染'
    expect(r8d0857Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0857Of(bad)).toBeNull()
      expect(r8d0857Line(bad)).toBe('')
      expect(r8d0857Level(bad)).toBe(0)
      expect(isR8D0857(bad)).toBe(false)
    }
  })

  it('r8d0857Ids 与表键一致', () => {
    expect(r8d0857Ids()).toEqual(Object.keys(R8D0857))
  })

  it('r8d0857Level / isR8D0857 一致', () => {
    for (const key of Object.keys(R8D0857)) expect(r8d0857Level(key)).toBe(r8d0857Of(key)!.level)
    const hit = Object.keys(R8D0857).find((k) => r8d0857Level(k) >= 2)!
    expect(isR8D0857(hit)).toBe(true)
    expect(isR8D0857('nope')).toBe(false)
  })

  it('r8d0857Line 含文字', () => {
    const key = Object.keys(R8D0857)[0]
    expect(r8d0857Line(key)).toContain(r8d0857Of(key)!.text)
  })
})
