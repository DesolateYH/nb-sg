import { describe, it, expect } from 'vitest'
import { R8D0886, r8d0886Of, r8d0886Line, r8d0886Level, isR8D0886, r8d0886Ids } from '../shared/social/npcR8d0886'

describe('NPC 节约胆', () => {
  it('每人都有节约胆记录', () => {
    for (const key of Object.keys(R8D0886)) {
      const v = r8d0886Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0886Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0886)[0]
    const v = r8d0886Of(key)!
    v.text = '污染'
    expect(r8d0886Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0886Of(bad)).toBeNull()
      expect(r8d0886Line(bad)).toBe('')
      expect(r8d0886Level(bad)).toBe(0)
      expect(isR8D0886(bad)).toBe(false)
    }
  })

  it('r8d0886Ids 与表键一致', () => {
    expect(r8d0886Ids()).toEqual(Object.keys(R8D0886))
  })

  it('r8d0886Level / isR8D0886 一致', () => {
    for (const key of Object.keys(R8D0886)) expect(r8d0886Level(key)).toBe(r8d0886Of(key)!.level)
    const hit = Object.keys(R8D0886).find((k) => r8d0886Level(k) >= 1)!
    expect(isR8D0886(hit)).toBe(true)
    expect(isR8D0886('nope')).toBe(false)
  })

  it('r8d0886Line 含文字', () => {
    const key = Object.keys(R8D0886)[0]
    expect(r8d0886Line(key)).toContain(r8d0886Of(key)!.text)
  })
})
