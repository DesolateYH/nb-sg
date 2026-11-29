import { describe, it, expect } from 'vitest'
import { R8D0870, r8d0870Of, r8d0870Line, r8d0870Level, isR8D0870, r8d0870Ids } from '../shared/social/npcR8d0870'

describe('NPC 无畏胆', () => {
  it('每人都有无畏胆记录', () => {
    for (const key of Object.keys(R8D0870)) {
      const v = r8d0870Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0870Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0870)[0]
    const v = r8d0870Of(key)!
    v.text = '污染'
    expect(r8d0870Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0870Of(bad)).toBeNull()
      expect(r8d0870Line(bad)).toBe('')
      expect(r8d0870Level(bad)).toBe(0)
      expect(isR8D0870(bad)).toBe(false)
    }
  })

  it('r8d0870Ids 与表键一致', () => {
    expect(r8d0870Ids()).toEqual(Object.keys(R8D0870))
  })

  it('r8d0870Level / isR8D0870 一致', () => {
    for (const key of Object.keys(R8D0870)) expect(r8d0870Level(key)).toBe(r8d0870Of(key)!.level)
    const hit = Object.keys(R8D0870).find((k) => r8d0870Level(k) >= 5)!
    expect(isR8D0870(hit)).toBe(true)
    expect(isR8D0870('nope')).toBe(false)
  })

  it('r8d0870Line 含文字', () => {
    const key = Object.keys(R8D0870)[0]
    expect(r8d0870Line(key)).toContain(r8d0870Of(key)!.text)
  })
})
