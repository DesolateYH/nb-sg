import { describe, it, expect } from 'vitest'
import { R8D0167, r8d0167Of, r8d0167Line, r8d0167Level, isR8D0167, r8d0167Ids } from '../shared/social/npcR8d0167'

describe('NPC 自立感', () => {
  it('每人都有自立感记录', () => {
    for (const key of Object.keys(R8D0167)) {
      const v = r8d0167Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0167Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0167)[0]
    const v = r8d0167Of(key)!
    v.text = '污染'
    expect(r8d0167Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0167Of(bad)).toBeNull()
      expect(r8d0167Line(bad)).toBe('')
      expect(r8d0167Level(bad)).toBe(0)
      expect(isR8D0167(bad)).toBe(false)
    }
  })

  it('r8d0167Ids 与表键一致', () => {
    expect(r8d0167Ids()).toEqual(Object.keys(R8D0167))
  })

  it('r8d0167Level / isR8D0167 一致', () => {
    for (const key of Object.keys(R8D0167)) expect(r8d0167Level(key)).toBe(r8d0167Of(key)!.level)
    const hit = Object.keys(R8D0167).find((k) => r8d0167Level(k) >= 2)!
    expect(isR8D0167(hit)).toBe(true)
    expect(isR8D0167('nope')).toBe(false)
  })

  it('r8d0167Line 含文字', () => {
    const key = Object.keys(R8D0167)[0]
    expect(r8d0167Line(key)).toContain(r8d0167Of(key)!.text)
  })
})
