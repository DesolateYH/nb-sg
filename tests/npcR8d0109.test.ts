import { describe, it, expect } from 'vitest'
import { R8D0109, r8d0109Of, r8d0109Line, r8d0109Level, isR8D0109, r8d0109Ids } from '../shared/social/npcR8d0109'

describe('NPC 沉着感', () => {
  it('每人都有沉着感记录', () => {
    for (const key of Object.keys(R8D0109)) {
      const v = r8d0109Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0109Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0109)[0]
    const v = r8d0109Of(key)!
    v.text = '污染'
    expect(r8d0109Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0109Of(bad)).toBeNull()
      expect(r8d0109Line(bad)).toBe('')
      expect(r8d0109Level(bad)).toBe(0)
      expect(isR8D0109(bad)).toBe(false)
    }
  })

  it('r8d0109Ids 与表键一致', () => {
    expect(r8d0109Ids()).toEqual(Object.keys(R8D0109))
  })

  it('r8d0109Level / isR8D0109 一致', () => {
    for (const key of Object.keys(R8D0109)) expect(r8d0109Level(key)).toBe(r8d0109Of(key)!.level)
    const hit = Object.keys(R8D0109).find((k) => r8d0109Level(k) >= 4)!
    expect(isR8D0109(hit)).toBe(true)
    expect(isR8D0109('nope')).toBe(false)
  })

  it('r8d0109Line 含文字', () => {
    const key = Object.keys(R8D0109)[0]
    expect(r8d0109Line(key)).toContain(r8d0109Of(key)!.text)
  })
})
