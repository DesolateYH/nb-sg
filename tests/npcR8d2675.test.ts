import { describe, it, expect } from 'vitest'
import { R8D2675, r8d2675Of, r8d2675Line, r8d2675Level, isR8D2675, r8d2675Ids } from '../shared/social/npcR8d2675'

describe('NPC 豪放韧', () => {
  it('每人都有豪放韧记录', () => {
    for (const key of Object.keys(R8D2675)) {
      const v = r8d2675Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2675Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2675)[0]
    const v = r8d2675Of(key)!
    v.text = '污染'
    expect(r8d2675Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2675Of(bad)).toBeNull()
      expect(r8d2675Line(bad)).toBe('')
      expect(r8d2675Level(bad)).toBe(0)
      expect(isR8D2675(bad)).toBe(false)
    }
  })

  it('r8d2675Ids 与表键一致', () => {
    expect(r8d2675Ids()).toEqual(Object.keys(R8D2675))
  })

  it('r8d2675Level / isR8D2675 一致', () => {
    for (const key of Object.keys(R8D2675)) expect(r8d2675Level(key)).toBe(r8d2675Of(key)!.level)
    const hit = Object.keys(R8D2675).find((k) => r8d2675Level(k) >= 5)!
    expect(isR8D2675(hit)).toBe(true)
    expect(isR8D2675('nope')).toBe(false)
  })

  it('r8d2675Line 含文字', () => {
    const key = Object.keys(R8D2675)[0]
    expect(r8d2675Line(key)).toContain(r8d2675Of(key)!.text)
  })
})
