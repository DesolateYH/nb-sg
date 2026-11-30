import { describe, it, expect } from 'vitest'
import { R8D2150, r8d2150Of, r8d2150Line, r8d2150Level, isR8D2150, r8d2150Ids } from '../shared/social/npcR8d2150'

describe('NPC 世故姿', () => {
  it('每人都有世故姿记录', () => {
    for (const key of Object.keys(R8D2150)) {
      const v = r8d2150Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2150Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2150)[0]
    const v = r8d2150Of(key)!
    v.text = '污染'
    expect(r8d2150Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2150Of(bad)).toBeNull()
      expect(r8d2150Line(bad)).toBe('')
      expect(r8d2150Level(bad)).toBe(0)
      expect(isR8D2150(bad)).toBe(false)
    }
  })

  it('r8d2150Ids 与表键一致', () => {
    expect(r8d2150Ids()).toEqual(Object.keys(R8D2150))
  })

  it('r8d2150Level / isR8D2150 一致', () => {
    for (const key of Object.keys(R8D2150)) expect(r8d2150Level(key)).toBe(r8d2150Of(key)!.level)
    const hit = Object.keys(R8D2150).find((k) => r8d2150Level(k) >= 5)!
    expect(isR8D2150(hit)).toBe(true)
    expect(isR8D2150('nope')).toBe(false)
  })

  it('r8d2150Line 含文字', () => {
    const key = Object.keys(R8D2150)[0]
    expect(r8d2150Line(key)).toContain(r8d2150Of(key)!.text)
  })
})
