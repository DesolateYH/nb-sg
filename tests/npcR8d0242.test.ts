import { describe, it, expect } from 'vitest'
import { R8D0242, r8d0242Of, r8d0242Line, r8d0242Level, isR8D0242, r8d0242Ids } from '../shared/social/npcR8d0242'

describe('NPC 虚心性', () => {
  it('每人都有虚心性记录', () => {
    for (const key of Object.keys(R8D0242)) {
      const v = r8d0242Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0242Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0242)[0]
    const v = r8d0242Of(key)!
    v.text = '污染'
    expect(r8d0242Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0242Of(bad)).toBeNull()
      expect(r8d0242Line(bad)).toBe('')
      expect(r8d0242Level(bad)).toBe(0)
      expect(isR8D0242(bad)).toBe(false)
    }
  })

  it('r8d0242Ids 与表键一致', () => {
    expect(r8d0242Ids()).toEqual(Object.keys(R8D0242))
  })

  it('r8d0242Level / isR8D0242 一致', () => {
    for (const key of Object.keys(R8D0242)) expect(r8d0242Level(key)).toBe(r8d0242Of(key)!.level)
    const hit = Object.keys(R8D0242).find((k) => r8d0242Level(k) >= 2)!
    expect(isR8D0242(hit)).toBe(true)
    expect(isR8D0242('nope')).toBe(false)
  })

  it('r8d0242Line 含文字', () => {
    const key = Object.keys(R8D0242)[0]
    expect(r8d0242Line(key)).toContain(r8d0242Of(key)!.text)
  })
})
