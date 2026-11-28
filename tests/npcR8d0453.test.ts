import { describe, it, expect } from 'vitest'
import { R8D0453, r8d0453Of, r8d0453Line, r8d0453Level, isR8D0453, r8d0453Ids } from '../shared/social/npcR8d0453'

describe('NPC 刚直气', () => {
  it('每人都有刚直气记录', () => {
    for (const key of Object.keys(R8D0453)) {
      const v = r8d0453Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0453Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0453)[0]
    const v = r8d0453Of(key)!
    v.text = '污染'
    expect(r8d0453Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0453Of(bad)).toBeNull()
      expect(r8d0453Line(bad)).toBe('')
      expect(r8d0453Level(bad)).toBe(0)
      expect(isR8D0453(bad)).toBe(false)
    }
  })

  it('r8d0453Ids 与表键一致', () => {
    expect(r8d0453Ids()).toEqual(Object.keys(R8D0453))
  })

  it('r8d0453Level / isR8D0453 一致', () => {
    for (const key of Object.keys(R8D0453)) expect(r8d0453Level(key)).toBe(r8d0453Of(key)!.level)
    const hit = Object.keys(R8D0453).find((k) => r8d0453Level(k) >= 3)!
    expect(isR8D0453(hit)).toBe(true)
    expect(isR8D0453('nope')).toBe(false)
  })

  it('r8d0453Line 含文字', () => {
    const key = Object.keys(R8D0453)[0]
    expect(r8d0453Line(key)).toContain(r8d0453Of(key)!.text)
  })
})
