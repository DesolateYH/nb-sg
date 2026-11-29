import { describe, it, expect } from 'vitest'
import { R8D0675, r8d0675Of, r8d0675Line, r8d0675Level, isR8D0675, r8d0675Ids } from '../shared/social/npcR8d0675'

describe('NPC 豪放韵', () => {
  it('每人都有豪放韵记录', () => {
    for (const key of Object.keys(R8D0675)) {
      const v = r8d0675Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0675Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0675)[0]
    const v = r8d0675Of(key)!
    v.text = '污染'
    expect(r8d0675Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0675Of(bad)).toBeNull()
      expect(r8d0675Line(bad)).toBe('')
      expect(r8d0675Level(bad)).toBe(0)
      expect(isR8D0675(bad)).toBe(false)
    }
  })

  it('r8d0675Ids 与表键一致', () => {
    expect(r8d0675Ids()).toEqual(Object.keys(R8D0675))
  })

  it('r8d0675Level / isR8D0675 一致', () => {
    for (const key of Object.keys(R8D0675)) expect(r8d0675Level(key)).toBe(r8d0675Of(key)!.level)
    const hit = Object.keys(R8D0675).find((k) => r8d0675Level(k) >= 5)!
    expect(isR8D0675(hit)).toBe(true)
    expect(isR8D0675('nope')).toBe(false)
  })

  it('r8d0675Line 含文字', () => {
    const key = Object.keys(R8D0675)[0]
    expect(r8d0675Line(key)).toContain(r8d0675Of(key)!.text)
  })
})
