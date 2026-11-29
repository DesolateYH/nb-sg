import { describe, it, expect } from 'vitest'
import { R8D0845, r8d0845Of, r8d0845Line, r8d0845Level, isR8D0845, r8d0845Ids } from '../shared/social/npcR8d0845'

describe('NPC 警觉胆', () => {
  it('每人都有警觉胆记录', () => {
    for (const key of Object.keys(R8D0845)) {
      const v = r8d0845Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0845Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0845)[0]
    const v = r8d0845Of(key)!
    v.text = '污染'
    expect(r8d0845Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0845Of(bad)).toBeNull()
      expect(r8d0845Line(bad)).toBe('')
      expect(r8d0845Level(bad)).toBe(0)
      expect(isR8D0845(bad)).toBe(false)
    }
  })

  it('r8d0845Ids 与表键一致', () => {
    expect(r8d0845Ids()).toEqual(Object.keys(R8D0845))
  })

  it('r8d0845Level / isR8D0845 一致', () => {
    for (const key of Object.keys(R8D0845)) expect(r8d0845Level(key)).toBe(r8d0845Of(key)!.level)
    const hit = Object.keys(R8D0845).find((k) => r8d0845Level(k) >= 5)!
    expect(isR8D0845(hit)).toBe(true)
    expect(isR8D0845('nope')).toBe(false)
  })

  it('r8d0845Line 含文字', () => {
    const key = Object.keys(R8D0845)[0]
    expect(r8d0845Line(key)).toContain(r8d0845Of(key)!.text)
  })
})
