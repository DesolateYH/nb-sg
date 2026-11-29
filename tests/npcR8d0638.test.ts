import { describe, it, expect } from 'vitest'
import { R8D0638, r8d0638Of, r8d0638Line, r8d0638Level, isR8D0638, r8d0638Ids } from '../shared/social/npcR8d0638'

describe('NPC 和善韵', () => {
  it('每人都有和善韵记录', () => {
    for (const key of Object.keys(R8D0638)) {
      const v = r8d0638Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0638Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0638)[0]
    const v = r8d0638Of(key)!
    v.text = '污染'
    expect(r8d0638Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0638Of(bad)).toBeNull()
      expect(r8d0638Line(bad)).toBe('')
      expect(r8d0638Level(bad)).toBe(0)
      expect(isR8D0638(bad)).toBe(false)
    }
  })

  it('r8d0638Ids 与表键一致', () => {
    expect(r8d0638Ids()).toEqual(Object.keys(R8D0638))
  })

  it('r8d0638Level / isR8D0638 一致', () => {
    for (const key of Object.keys(R8D0638)) expect(r8d0638Level(key)).toBe(r8d0638Of(key)!.level)
    const hit = Object.keys(R8D0638).find((k) => r8d0638Level(k) >= 3)!
    expect(isR8D0638(hit)).toBe(true)
    expect(isR8D0638('nope')).toBe(false)
  })

  it('r8d0638Line 含文字', () => {
    const key = Object.keys(R8D0638)[0]
    expect(r8d0638Line(key)).toContain(r8d0638Of(key)!.text)
  })
})
