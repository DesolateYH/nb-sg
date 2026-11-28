import { describe, it, expect } from 'vitest'
import { R8D0150, r8d0150Of, r8d0150Line, r8d0150Level, isR8D0150, r8d0150Ids } from '../shared/social/npcR8d0150'

describe('NPC 世故感', () => {
  it('每人都有世故感记录', () => {
    for (const key of Object.keys(R8D0150)) {
      const v = r8d0150Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0150Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0150)[0]
    const v = r8d0150Of(key)!
    v.text = '污染'
    expect(r8d0150Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0150Of(bad)).toBeNull()
      expect(r8d0150Line(bad)).toBe('')
      expect(r8d0150Level(bad)).toBe(0)
      expect(isR8D0150(bad)).toBe(false)
    }
  })

  it('r8d0150Ids 与表键一致', () => {
    expect(r8d0150Ids()).toEqual(Object.keys(R8D0150))
  })

  it('r8d0150Level / isR8D0150 一致', () => {
    for (const key of Object.keys(R8D0150)) expect(r8d0150Level(key)).toBe(r8d0150Of(key)!.level)
    const hit = Object.keys(R8D0150).find((k) => r8d0150Level(k) >= 5)!
    expect(isR8D0150(hit)).toBe(true)
    expect(isR8D0150('nope')).toBe(false)
  })

  it('r8d0150Line 含文字', () => {
    const key = Object.keys(R8D0150)[0]
    expect(r8d0150Line(key)).toContain(r8d0150Of(key)!.text)
  })
})
