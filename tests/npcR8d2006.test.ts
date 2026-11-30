import { describe, it, expect } from 'vitest'
import { R8D2006, r8d2006Of, r8d2006Line, r8d2006Level, isR8D2006, r8d2006Ids } from '../shared/social/npcR8d2006'

describe('NPC 果敢风', () => {
  it('每人都有果敢风记录', () => {
    for (const key of Object.keys(R8D2006)) {
      const v = r8d2006Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2006Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2006)[0]
    const v = r8d2006Of(key)!
    v.text = '污染'
    expect(r8d2006Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2006Of(bad)).toBeNull()
      expect(r8d2006Line(bad)).toBe('')
      expect(r8d2006Level(bad)).toBe(0)
      expect(isR8D2006(bad)).toBe(false)
    }
  })

  it('r8d2006Ids 与表键一致', () => {
    expect(r8d2006Ids()).toEqual(Object.keys(R8D2006))
  })

  it('r8d2006Level / isR8D2006 一致', () => {
    for (const key of Object.keys(R8D2006)) expect(r8d2006Level(key)).toBe(r8d2006Of(key)!.level)
    const hit = Object.keys(R8D2006).find((k) => r8d2006Level(k) >= 1)!
    expect(isR8D2006(hit)).toBe(true)
    expect(isR8D2006('nope')).toBe(false)
  })

  it('r8d2006Line 含文字', () => {
    const key = Object.keys(R8D2006)[0]
    expect(r8d2006Line(key)).toContain(r8d2006Of(key)!.text)
  })
})
