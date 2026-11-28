import { describe, it, expect } from 'vitest'
import { R8D0280, r8d0280Of, r8d0280Line, r8d0280Level, isR8D0280, r8d0280Ids } from '../shared/social/npcR8d0280'

describe('NPC 温柔性', () => {
  it('每人都有温柔性记录', () => {
    for (const key of Object.keys(R8D0280)) {
      const v = r8d0280Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0280Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0280)[0]
    const v = r8d0280Of(key)!
    v.text = '污染'
    expect(r8d0280Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0280Of(bad)).toBeNull()
      expect(r8d0280Line(bad)).toBe('')
      expect(r8d0280Level(bad)).toBe(0)
      expect(isR8D0280(bad)).toBe(false)
    }
  })

  it('r8d0280Ids 与表键一致', () => {
    expect(r8d0280Ids()).toEqual(Object.keys(R8D0280))
  })

  it('r8d0280Level / isR8D0280 一致', () => {
    for (const key of Object.keys(R8D0280)) expect(r8d0280Level(key)).toBe(r8d0280Of(key)!.level)
    const hit = Object.keys(R8D0280).find((k) => r8d0280Level(k) >= 5)!
    expect(isR8D0280(hit)).toBe(true)
    expect(isR8D0280('nope')).toBe(false)
  })

  it('r8d0280Line 含文字', () => {
    const key = Object.keys(R8D0280)[0]
    expect(r8d0280Line(key)).toContain(r8d0280Of(key)!.text)
  })
})
