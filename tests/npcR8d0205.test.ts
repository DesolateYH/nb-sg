import { describe, it, expect } from 'vitest'
import { R8D0205, r8d0205Of, r8d0205Line, r8d0205Level, isR8D0205, r8d0205Ids } from '../shared/social/npcR8d0205'

describe('NPC 敏锐性', () => {
  it('每人都有敏锐性记录', () => {
    for (const key of Object.keys(R8D0205)) {
      const v = r8d0205Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0205Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0205)[0]
    const v = r8d0205Of(key)!
    v.text = '污染'
    expect(r8d0205Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0205Of(bad)).toBeNull()
      expect(r8d0205Line(bad)).toBe('')
      expect(r8d0205Level(bad)).toBe(0)
      expect(isR8D0205(bad)).toBe(false)
    }
  })

  it('r8d0205Ids 与表键一致', () => {
    expect(r8d0205Ids()).toEqual(Object.keys(R8D0205))
  })

  it('r8d0205Level / isR8D0205 一致', () => {
    for (const key of Object.keys(R8D0205)) expect(r8d0205Level(key)).toBe(r8d0205Of(key)!.level)
    const hit = Object.keys(R8D0205).find((k) => r8d0205Level(k) >= 5)!
    expect(isR8D0205(hit)).toBe(true)
    expect(isR8D0205('nope')).toBe(false)
  })

  it('r8d0205Line 含文字', () => {
    const key = Object.keys(R8D0205)[0]
    expect(r8d0205Line(key)).toContain(r8d0205Of(key)!.text)
  })
})
