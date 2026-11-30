import { describe, it, expect } from 'vitest'
import { R8D1287, r8d1287Of, r8d1287Line, r8d1287Level, isR8D1287, r8d1287Ids } from '../shared/social/npcR8d1287'

describe('NPC 廉洁意', () => {
  it('每人都有廉洁意记录', () => {
    for (const key of Object.keys(R8D1287)) {
      const v = r8d1287Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1287Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1287)[0]
    const v = r8d1287Of(key)!
    v.text = '污染'
    expect(r8d1287Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1287Of(bad)).toBeNull()
      expect(r8d1287Line(bad)).toBe('')
      expect(r8d1287Level(bad)).toBe(0)
      expect(isR8D1287(bad)).toBe(false)
    }
  })

  it('r8d1287Ids 与表键一致', () => {
    expect(r8d1287Ids()).toEqual(Object.keys(R8D1287))
  })

  it('r8d1287Level / isR8D1287 一致', () => {
    for (const key of Object.keys(R8D1287)) expect(r8d1287Level(key)).toBe(r8d1287Of(key)!.level)
    const hit = Object.keys(R8D1287).find((k) => r8d1287Level(k) >= 2)!
    expect(isR8D1287(hit)).toBe(true)
    expect(isR8D1287('nope')).toBe(false)
  })

  it('r8d1287Line 含文字', () => {
    const key = Object.keys(R8D1287)[0]
    expect(r8d1287Line(key)).toContain(r8d1287Of(key)!.text)
  })
})
