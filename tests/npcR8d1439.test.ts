import { describe, it, expect } from 'vitest'
import { R8D1439, r8d1439Of, r8d1439Line, r8d1439Level, isR8D1439, r8d1439Ids } from '../shared/social/npcR8d1439'

describe('NPC 温和思', () => {
  it('每人都有温和思记录', () => {
    for (const key of Object.keys(R8D1439)) {
      const v = r8d1439Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1439Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1439)[0]
    const v = r8d1439Of(key)!
    v.text = '污染'
    expect(r8d1439Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1439Of(bad)).toBeNull()
      expect(r8d1439Line(bad)).toBe('')
      expect(r8d1439Level(bad)).toBe(0)
      expect(isR8D1439(bad)).toBe(false)
    }
  })

  it('r8d1439Ids 与表键一致', () => {
    expect(r8d1439Ids()).toEqual(Object.keys(R8D1439))
  })

  it('r8d1439Level / isR8D1439 一致', () => {
    for (const key of Object.keys(R8D1439)) expect(r8d1439Level(key)).toBe(r8d1439Of(key)!.level)
    const hit = Object.keys(R8D1439).find((k) => r8d1439Level(k) >= 4)!
    expect(isR8D1439(hit)).toBe(true)
    expect(isR8D1439('nope')).toBe(false)
  })

  it('r8d1439Line 含文字', () => {
    const key = Object.keys(R8D1439)[0]
    expect(r8d1439Line(key)).toContain(r8d1439Of(key)!.text)
  })
})
