import { describe, it, expect } from 'vitest'
import { R8D0554, r8d0554Of, r8d0554Line, r8d0554Level, isR8D0554, r8d0554Ids } from '../shared/social/npcR8d0554'

describe('NPC 仗义神', () => {
  it('每人都有仗义神记录', () => {
    for (const key of Object.keys(R8D0554)) {
      const v = r8d0554Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0554Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0554)[0]
    const v = r8d0554Of(key)!
    v.text = '污染'
    expect(r8d0554Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0554Of(bad)).toBeNull()
      expect(r8d0554Line(bad)).toBe('')
      expect(r8d0554Level(bad)).toBe(0)
      expect(isR8D0554(bad)).toBe(false)
    }
  })

  it('r8d0554Ids 与表键一致', () => {
    expect(r8d0554Ids()).toEqual(Object.keys(R8D0554))
  })

  it('r8d0554Level / isR8D0554 一致', () => {
    for (const key of Object.keys(R8D0554)) expect(r8d0554Level(key)).toBe(r8d0554Of(key)!.level)
    const hit = Object.keys(R8D0554).find((k) => r8d0554Level(k) >= 4)!
    expect(isR8D0554(hit)).toBe(true)
    expect(isR8D0554('nope')).toBe(false)
  })

  it('r8d0554Line 含文字', () => {
    const key = Object.keys(R8D0554)[0]
    expect(r8d0554Line(key)).toContain(r8d0554Of(key)!.text)
  })
})
