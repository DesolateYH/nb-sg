import { describe, it, expect } from 'vitest'
import { R8D0287, r8d0287Of, r8d0287Line, r8d0287Level, isR8D0287, r8d0287Ids } from '../shared/social/npcR8d0287'

describe('NPC 廉洁性', () => {
  it('每人都有廉洁性记录', () => {
    for (const key of Object.keys(R8D0287)) {
      const v = r8d0287Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0287Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0287)[0]
    const v = r8d0287Of(key)!
    v.text = '污染'
    expect(r8d0287Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0287Of(bad)).toBeNull()
      expect(r8d0287Line(bad)).toBe('')
      expect(r8d0287Level(bad)).toBe(0)
      expect(isR8D0287(bad)).toBe(false)
    }
  })

  it('r8d0287Ids 与表键一致', () => {
    expect(r8d0287Ids()).toEqual(Object.keys(R8D0287))
  })

  it('r8d0287Level / isR8D0287 一致', () => {
    for (const key of Object.keys(R8D0287)) expect(r8d0287Level(key)).toBe(r8d0287Of(key)!.level)
    const hit = Object.keys(R8D0287).find((k) => r8d0287Level(k) >= 2)!
    expect(isR8D0287(hit)).toBe(true)
    expect(isR8D0287('nope')).toBe(false)
  })

  it('r8d0287Line 含文字', () => {
    const key = Object.keys(R8D0287)[0]
    expect(r8d0287Line(key)).toContain(r8d0287Of(key)!.text)
  })
})
