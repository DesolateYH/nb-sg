import { describe, it, expect } from 'vitest'
import { R8D0021, r8d0021Of, r8d0021Line, r8d0021Level, isR8D0021, r8d0021Ids } from '../shared/social/npcR8d0021'

describe('NPC 认真度', () => {
  it('每人都有认真度记录', () => {
    for (const key of Object.keys(R8D0021)) {
      const v = r8d0021Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0021Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0021)[0]
    const v = r8d0021Of(key)!
    v.text = '污染'
    expect(r8d0021Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0021Of(bad)).toBeNull()
      expect(r8d0021Line(bad)).toBe('')
      expect(r8d0021Level(bad)).toBe(0)
      expect(isR8D0021(bad)).toBe(false)
    }
  })

  it('r8d0021Ids 与表键一致', () => {
    expect(r8d0021Ids()).toEqual(Object.keys(R8D0021))
  })

  it('r8d0021Level / isR8D0021 一致', () => {
    for (const key of Object.keys(R8D0021)) expect(r8d0021Level(key)).toBe(r8d0021Of(key)!.level)
    const hit = Object.keys(R8D0021).find((k) => r8d0021Level(k) >= 1)!
    expect(isR8D0021(hit)).toBe(true)
    expect(isR8D0021('nope')).toBe(false)
  })

  it('r8d0021Line 含文字', () => {
    const key = Object.keys(R8D0021)[0]
    expect(r8d0021Line(key)).toContain(r8d0021Of(key)!.text)
  })
})
