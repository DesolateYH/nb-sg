import { describe, it, expect } from 'vitest'
import { R8D0945, r8d0945Of, r8d0945Line, r8d0945Level, isR8D0945, r8d0945Ids } from '../shared/social/npcR8d0945'

describe('NPC 警觉锋', () => {
  it('每人都有警觉锋记录', () => {
    for (const key of Object.keys(R8D0945)) {
      const v = r8d0945Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0945Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0945)[0]
    const v = r8d0945Of(key)!
    v.text = '污染'
    expect(r8d0945Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0945Of(bad)).toBeNull()
      expect(r8d0945Line(bad)).toBe('')
      expect(r8d0945Level(bad)).toBe(0)
      expect(isR8D0945(bad)).toBe(false)
    }
  })

  it('r8d0945Ids 与表键一致', () => {
    expect(r8d0945Ids()).toEqual(Object.keys(R8D0945))
  })

  it('r8d0945Level / isR8D0945 一致', () => {
    for (const key of Object.keys(R8D0945)) expect(r8d0945Level(key)).toBe(r8d0945Of(key)!.level)
    const hit = Object.keys(R8D0945).find((k) => r8d0945Level(k) >= 5)!
    expect(isR8D0945(hit)).toBe(true)
    expect(isR8D0945('nope')).toBe(false)
  })

  it('r8d0945Line 含文字', () => {
    const key = Object.keys(R8D0945)[0]
    expect(r8d0945Line(key)).toContain(r8d0945Of(key)!.text)
  })
})
