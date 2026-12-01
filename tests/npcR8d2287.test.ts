import { describe, it, expect } from 'vitest'
import { R8D2287, r8d2287Of, r8d2287Line, r8d2287Level, isR8D2287, r8d2287Ids } from '../shared/social/npcR8d2287'

describe('NPC 廉洁态', () => {
  it('每人都有廉洁态记录', () => {
    for (const key of Object.keys(R8D2287)) {
      const v = r8d2287Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2287Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2287)[0]
    const v = r8d2287Of(key)!
    v.text = '污染'
    expect(r8d2287Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2287Of(bad)).toBeNull()
      expect(r8d2287Line(bad)).toBe('')
      expect(r8d2287Level(bad)).toBe(0)
      expect(isR8D2287(bad)).toBe(false)
    }
  })

  it('r8d2287Ids 与表键一致', () => {
    expect(r8d2287Ids()).toEqual(Object.keys(R8D2287))
  })

  it('r8d2287Level / isR8D2287 一致', () => {
    for (const key of Object.keys(R8D2287)) expect(r8d2287Level(key)).toBe(r8d2287Of(key)!.level)
    const hit = Object.keys(R8D2287).find((k) => r8d2287Level(k) >= 2)!
    expect(isR8D2287(hit)).toBe(true)
    expect(isR8D2287('nope')).toBe(false)
  })

  it('r8d2287Line 含文字', () => {
    const key = Object.keys(R8D2287)[0]
    expect(r8d2287Line(key)).toContain(r8d2287Of(key)!.text)
  })
})
