import { describe, it, expect } from 'vitest'
import { R8D2109, r8d2109Of, r8d2109Line, r8d2109Level, isR8D2109, r8d2109Ids } from '../shared/social/npcR8d2109'

describe('NPC 沉着姿', () => {
  it('每人都有沉着姿记录', () => {
    for (const key of Object.keys(R8D2109)) {
      const v = r8d2109Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2109Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2109)[0]
    const v = r8d2109Of(key)!
    v.text = '污染'
    expect(r8d2109Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2109Of(bad)).toBeNull()
      expect(r8d2109Line(bad)).toBe('')
      expect(r8d2109Level(bad)).toBe(0)
      expect(isR8D2109(bad)).toBe(false)
    }
  })

  it('r8d2109Ids 与表键一致', () => {
    expect(r8d2109Ids()).toEqual(Object.keys(R8D2109))
  })

  it('r8d2109Level / isR8D2109 一致', () => {
    for (const key of Object.keys(R8D2109)) expect(r8d2109Level(key)).toBe(r8d2109Of(key)!.level)
    const hit = Object.keys(R8D2109).find((k) => r8d2109Level(k) >= 4)!
    expect(isR8D2109(hit)).toBe(true)
    expect(isR8D2109('nope')).toBe(false)
  })

  it('r8d2109Line 含文字', () => {
    const key = Object.keys(R8D2109)[0]
    expect(r8d2109Line(key)).toContain(r8d2109Of(key)!.text)
  })
})
