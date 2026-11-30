import { describe, it, expect } from 'vitest'
import { R8D1196, r8d1196Of, r8d1196Line, r8d1196Level, isR8D1196, r8d1196Ids } from '../shared/social/npcR8d1196'

describe('NPC 专心情', () => {
  it('每人都有专心情记录', () => {
    for (const key of Object.keys(R8D1196)) {
      const v = r8d1196Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1196Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1196)[0]
    const v = r8d1196Of(key)!
    v.text = '污染'
    expect(r8d1196Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1196Of(bad)).toBeNull()
      expect(r8d1196Line(bad)).toBe('')
      expect(r8d1196Level(bad)).toBe(0)
      expect(isR8D1196(bad)).toBe(false)
    }
  })

  it('r8d1196Ids 与表键一致', () => {
    expect(r8d1196Ids()).toEqual(Object.keys(R8D1196))
  })

  it('r8d1196Level / isR8D1196 一致', () => {
    for (const key of Object.keys(R8D1196)) expect(r8d1196Level(key)).toBe(r8d1196Of(key)!.level)
    const hit = Object.keys(R8D1196).find((k) => r8d1196Level(k) >= 1)!
    expect(isR8D1196(hit)).toBe(true)
    expect(isR8D1196('nope')).toBe(false)
  })

  it('r8d1196Line 含文字', () => {
    const key = Object.keys(R8D1196)[0]
    expect(r8d1196Line(key)).toContain(r8d1196Of(key)!.text)
  })
})
