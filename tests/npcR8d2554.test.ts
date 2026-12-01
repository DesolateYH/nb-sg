import { describe, it, expect } from 'vitest'
import { R8D2554, r8d2554Of, r8d2554Line, r8d2554Level, isR8D2554, r8d2554Ids } from '../shared/social/npcR8d2554'

describe('NPC 仗义锐', () => {
  it('每人都有仗义锐记录', () => {
    for (const key of Object.keys(R8D2554)) {
      const v = r8d2554Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2554Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2554)[0]
    const v = r8d2554Of(key)!
    v.text = '污染'
    expect(r8d2554Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2554Of(bad)).toBeNull()
      expect(r8d2554Line(bad)).toBe('')
      expect(r8d2554Level(bad)).toBe(0)
      expect(isR8D2554(bad)).toBe(false)
    }
  })

  it('r8d2554Ids 与表键一致', () => {
    expect(r8d2554Ids()).toEqual(Object.keys(R8D2554))
  })

  it('r8d2554Level / isR8D2554 一致', () => {
    for (const key of Object.keys(R8D2554)) expect(r8d2554Level(key)).toBe(r8d2554Of(key)!.level)
    const hit = Object.keys(R8D2554).find((k) => r8d2554Level(k) >= 4)!
    expect(isR8D2554(hit)).toBe(true)
    expect(isR8D2554('nope')).toBe(false)
  })

  it('r8d2554Line 含文字', () => {
    const key = Object.keys(R8D2554)[0]
    expect(r8d2554Line(key)).toContain(r8d2554Of(key)!.text)
  })
})
