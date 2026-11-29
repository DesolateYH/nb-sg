import { describe, it, expect } from 'vitest'
import { R8D0745, r8d0745Of, r8d0745Line, r8d0745Level, isR8D0745, r8d0745Ids } from '../shared/social/npcR8d0745'

describe('NPC 警觉骨', () => {
  it('每人都有警觉骨记录', () => {
    for (const key of Object.keys(R8D0745)) {
      const v = r8d0745Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0745Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0745)[0]
    const v = r8d0745Of(key)!
    v.text = '污染'
    expect(r8d0745Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0745Of(bad)).toBeNull()
      expect(r8d0745Line(bad)).toBe('')
      expect(r8d0745Level(bad)).toBe(0)
      expect(isR8D0745(bad)).toBe(false)
    }
  })

  it('r8d0745Ids 与表键一致', () => {
    expect(r8d0745Ids()).toEqual(Object.keys(R8D0745))
  })

  it('r8d0745Level / isR8D0745 一致', () => {
    for (const key of Object.keys(R8D0745)) expect(r8d0745Level(key)).toBe(r8d0745Of(key)!.level)
    const hit = Object.keys(R8D0745).find((k) => r8d0745Level(k) >= 5)!
    expect(isR8D0745(hit)).toBe(true)
    expect(isR8D0745('nope')).toBe(false)
  })

  it('r8d0745Line 含文字', () => {
    const key = Object.keys(R8D0745)[0]
    expect(r8d0745Line(key)).toContain(r8d0745Of(key)!.text)
  })
})
