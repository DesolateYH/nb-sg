import { describe, it, expect } from 'vitest'
import { R8D2196, r8d2196Of, r8d2196Line, r8d2196Level, isR8D2196, r8d2196Ids } from '../shared/social/npcR8d2196'

describe('NPC 专心姿', () => {
  it('每人都有专心姿记录', () => {
    for (const key of Object.keys(R8D2196)) {
      const v = r8d2196Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2196Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2196)[0]
    const v = r8d2196Of(key)!
    v.text = '污染'
    expect(r8d2196Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2196Of(bad)).toBeNull()
      expect(r8d2196Line(bad)).toBe('')
      expect(r8d2196Level(bad)).toBe(0)
      expect(isR8D2196(bad)).toBe(false)
    }
  })

  it('r8d2196Ids 与表键一致', () => {
    expect(r8d2196Ids()).toEqual(Object.keys(R8D2196))
  })

  it('r8d2196Level / isR8D2196 一致', () => {
    for (const key of Object.keys(R8D2196)) expect(r8d2196Level(key)).toBe(r8d2196Of(key)!.level)
    const hit = Object.keys(R8D2196).find((k) => r8d2196Level(k) >= 1)!
    expect(isR8D2196(hit)).toBe(true)
    expect(isR8D2196('nope')).toBe(false)
  })

  it('r8d2196Line 含文字', () => {
    const key = Object.keys(R8D2196)[0]
    expect(r8d2196Line(key)).toContain(r8d2196Of(key)!.text)
  })
})
