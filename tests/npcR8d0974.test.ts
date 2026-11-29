import { describe, it, expect } from 'vitest'
import { R8D0974, r8d0974Of, r8d0974Line, r8d0974Level, isR8D0974, r8d0974Ids } from '../shared/social/npcR8d0974'

describe('NPC 粗犷锋', () => {
  it('每人都有粗犷锋记录', () => {
    for (const key of Object.keys(R8D0974)) {
      const v = r8d0974Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0974Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0974)[0]
    const v = r8d0974Of(key)!
    v.text = '污染'
    expect(r8d0974Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0974Of(bad)).toBeNull()
      expect(r8d0974Line(bad)).toBe('')
      expect(r8d0974Level(bad)).toBe(0)
      expect(isR8D0974(bad)).toBe(false)
    }
  })

  it('r8d0974Ids 与表键一致', () => {
    expect(r8d0974Ids()).toEqual(Object.keys(R8D0974))
  })

  it('r8d0974Level / isR8D0974 一致', () => {
    for (const key of Object.keys(R8D0974)) expect(r8d0974Level(key)).toBe(r8d0974Of(key)!.level)
    const hit = Object.keys(R8D0974).find((k) => r8d0974Level(k) >= 4)!
    expect(isR8D0974(hit)).toBe(true)
    expect(isR8D0974('nope')).toBe(false)
  })

  it('r8d0974Line 含文字', () => {
    const key = Object.keys(R8D0974)[0]
    expect(r8d0974Line(key)).toContain(r8d0974Of(key)!.text)
  })
})
