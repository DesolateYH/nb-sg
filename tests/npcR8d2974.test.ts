import { describe, it, expect } from 'vitest'
import { R8D2974, r8d2974Of, r8d2974Line, r8d2974Level, isR8D2974, r8d2974Ids } from '../shared/social/npcR8d2974'

describe('NPC 粗犷穆', () => {
  it('每人都有粗犷穆记录', () => {
    for (const key of Object.keys(R8D2974)) {
      const v = r8d2974Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2974Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2974)[0]
    const v = r8d2974Of(key)!
    v.text = '污染'
    expect(r8d2974Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2974Of(bad)).toBeNull()
      expect(r8d2974Line(bad)).toBe('')
      expect(r8d2974Level(bad)).toBe(0)
      expect(isR8D2974(bad)).toBe(false)
    }
  })

  it('r8d2974Ids 与表键一致', () => {
    expect(r8d2974Ids()).toEqual(Object.keys(R8D2974))
  })

  it('r8d2974Level / isR8D2974 一致', () => {
    for (const key of Object.keys(R8D2974)) expect(r8d2974Level(key)).toBe(r8d2974Of(key)!.level)
    const hit = Object.keys(R8D2974).find((k) => r8d2974Level(k) >= 4)!
    expect(isR8D2974(hit)).toBe(true)
    expect(isR8D2974('nope')).toBe(false)
  })

  it('r8d2974Line 含文字', () => {
    const key = Object.keys(R8D2974)[0]
    expect(r8d2974Line(key)).toContain(r8d2974Of(key)!.text)
  })
})
