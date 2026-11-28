import { describe, it, expect } from 'vitest'
import { R8D0070, r8d0070Of, r8d0070Line, r8d0070Level, isR8D0070, r8d0070Ids } from '../shared/social/npcR8d0070'

describe('NPC 无畏度', () => {
  it('每人都有无畏度记录', () => {
    for (const key of Object.keys(R8D0070)) {
      const v = r8d0070Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0070Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0070)[0]
    const v = r8d0070Of(key)!
    v.text = '污染'
    expect(r8d0070Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0070Of(bad)).toBeNull()
      expect(r8d0070Line(bad)).toBe('')
      expect(r8d0070Level(bad)).toBe(0)
      expect(isR8D0070(bad)).toBe(false)
    }
  })

  it('r8d0070Ids 与表键一致', () => {
    expect(r8d0070Ids()).toEqual(Object.keys(R8D0070))
  })

  it('r8d0070Level / isR8D0070 一致', () => {
    for (const key of Object.keys(R8D0070)) expect(r8d0070Level(key)).toBe(r8d0070Of(key)!.level)
    const hit = Object.keys(R8D0070).find((k) => r8d0070Level(k) >= 5)!
    expect(isR8D0070(hit)).toBe(true)
    expect(isR8D0070('nope')).toBe(false)
  })

  it('r8d0070Line 含文字', () => {
    const key = Object.keys(R8D0070)[0]
    expect(r8d0070Line(key)).toContain(r8d0070Of(key)!.text)
  })
})
