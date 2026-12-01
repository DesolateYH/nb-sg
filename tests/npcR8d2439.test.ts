import { describe, it, expect } from 'vitest'
import { R8D2439, r8d2439Of, r8d2439Line, r8d2439Level, isR8D2439, r8d2439Ids } from '../shared/social/npcR8d2439'

describe('NPC 温和魄', () => {
  it('每人都有温和魄记录', () => {
    for (const key of Object.keys(R8D2439)) {
      const v = r8d2439Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2439Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2439)[0]
    const v = r8d2439Of(key)!
    v.text = '污染'
    expect(r8d2439Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2439Of(bad)).toBeNull()
      expect(r8d2439Line(bad)).toBe('')
      expect(r8d2439Level(bad)).toBe(0)
      expect(isR8D2439(bad)).toBe(false)
    }
  })

  it('r8d2439Ids 与表键一致', () => {
    expect(r8d2439Ids()).toEqual(Object.keys(R8D2439))
  })

  it('r8d2439Level / isR8D2439 一致', () => {
    for (const key of Object.keys(R8D2439)) expect(r8d2439Level(key)).toBe(r8d2439Of(key)!.level)
    const hit = Object.keys(R8D2439).find((k) => r8d2439Level(k) >= 4)!
    expect(isR8D2439(hit)).toBe(true)
    expect(isR8D2439('nope')).toBe(false)
  })

  it('r8d2439Line 含文字', () => {
    const key = Object.keys(R8D2439)[0]
    expect(r8d2439Line(key)).toContain(r8d2439Of(key)!.text)
  })
})
