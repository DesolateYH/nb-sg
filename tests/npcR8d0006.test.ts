import { describe, it, expect } from 'vitest'
import { R8D0006, r8d0006Of, r8d0006Line, r8d0006Level, isR8D0006, r8d0006Ids } from '../shared/social/npcR8d0006'

describe('NPC 果敢度', () => {
  it('每人都有果敢度记录', () => {
    for (const key of Object.keys(R8D0006)) {
      const v = r8d0006Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0006Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0006)[0]
    const v = r8d0006Of(key)!
    v.text = '污染'
    expect(r8d0006Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0006Of(bad)).toBeNull()
      expect(r8d0006Line(bad)).toBe('')
      expect(r8d0006Level(bad)).toBe(0)
      expect(isR8D0006(bad)).toBe(false)
    }
  })

  it('r8d0006Ids 与表键一致', () => {
    expect(r8d0006Ids()).toEqual(Object.keys(R8D0006))
  })

  it('r8d0006Level / isR8D0006 一致', () => {
    for (const key of Object.keys(R8D0006)) expect(r8d0006Level(key)).toBe(r8d0006Of(key)!.level)
    const hit = Object.keys(R8D0006).find((k) => r8d0006Level(k) >= 1)!
    expect(isR8D0006(hit)).toBe(true)
    expect(isR8D0006('nope')).toBe(false)
  })

  it('r8d0006Line 含文字', () => {
    const key = Object.keys(R8D0006)[0]
    expect(r8d0006Line(key)).toContain(r8d0006Of(key)!.text)
  })
})
