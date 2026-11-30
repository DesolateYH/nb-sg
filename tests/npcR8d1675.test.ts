import { describe, it, expect } from 'vitest'
import { R8D1675, r8d1675Of, r8d1675Line, r8d1675Level, isR8D1675, r8d1675Ids } from '../shared/social/npcR8d1675'

describe('NPC 豪放识', () => {
  it('每人都有豪放识记录', () => {
    for (const key of Object.keys(R8D1675)) {
      const v = r8d1675Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1675Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1675)[0]
    const v = r8d1675Of(key)!
    v.text = '污染'
    expect(r8d1675Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1675Of(bad)).toBeNull()
      expect(r8d1675Line(bad)).toBe('')
      expect(r8d1675Level(bad)).toBe(0)
      expect(isR8D1675(bad)).toBe(false)
    }
  })

  it('r8d1675Ids 与表键一致', () => {
    expect(r8d1675Ids()).toEqual(Object.keys(R8D1675))
  })

  it('r8d1675Level / isR8D1675 一致', () => {
    for (const key of Object.keys(R8D1675)) expect(r8d1675Level(key)).toBe(r8d1675Of(key)!.level)
    const hit = Object.keys(R8D1675).find((k) => r8d1675Level(k) >= 5)!
    expect(isR8D1675(hit)).toBe(true)
    expect(isR8D1675('nope')).toBe(false)
  })

  it('r8d1675Line 含文字', () => {
    const key = Object.keys(R8D1675)[0]
    expect(r8d1675Line(key)).toContain(r8d1675Of(key)!.text)
  })
})
