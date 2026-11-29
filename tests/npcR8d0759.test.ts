import { describe, it, expect } from 'vitest'
import { R8D0759, r8d0759Of, r8d0759Line, r8d0759Level, isR8D0759, r8d0759Ids } from '../shared/social/npcR8d0759'

describe('NPC 纯真骨', () => {
  it('每人都有纯真骨记录', () => {
    for (const key of Object.keys(R8D0759)) {
      const v = r8d0759Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0759Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0759)[0]
    const v = r8d0759Of(key)!
    v.text = '污染'
    expect(r8d0759Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0759Of(bad)).toBeNull()
      expect(r8d0759Line(bad)).toBe('')
      expect(r8d0759Level(bad)).toBe(0)
      expect(isR8D0759(bad)).toBe(false)
    }
  })

  it('r8d0759Ids 与表键一致', () => {
    expect(r8d0759Ids()).toEqual(Object.keys(R8D0759))
  })

  it('r8d0759Level / isR8D0759 一致', () => {
    for (const key of Object.keys(R8D0759)) expect(r8d0759Level(key)).toBe(r8d0759Of(key)!.level)
    const hit = Object.keys(R8D0759).find((k) => r8d0759Level(k) >= 4)!
    expect(isR8D0759(hit)).toBe(true)
    expect(isR8D0759('nope')).toBe(false)
  })

  it('r8d0759Line 含文字', () => {
    const key = Object.keys(R8D0759)[0]
    expect(r8d0759Line(key)).toContain(r8d0759Of(key)!.text)
  })
})
