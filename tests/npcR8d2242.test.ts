import { describe, it, expect } from 'vitest'
import { R8D2242, r8d2242Of, r8d2242Line, r8d2242Level, isR8D2242, r8d2242Ids } from '../shared/social/npcR8d2242'

describe('NPC 虚心态', () => {
  it('每人都有虚心态记录', () => {
    for (const key of Object.keys(R8D2242)) {
      const v = r8d2242Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2242Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2242)[0]
    const v = r8d2242Of(key)!
    v.text = '污染'
    expect(r8d2242Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2242Of(bad)).toBeNull()
      expect(r8d2242Line(bad)).toBe('')
      expect(r8d2242Level(bad)).toBe(0)
      expect(isR8D2242(bad)).toBe(false)
    }
  })

  it('r8d2242Ids 与表键一致', () => {
    expect(r8d2242Ids()).toEqual(Object.keys(R8D2242))
  })

  it('r8d2242Level / isR8D2242 一致', () => {
    for (const key of Object.keys(R8D2242)) expect(r8d2242Level(key)).toBe(r8d2242Of(key)!.level)
    const hit = Object.keys(R8D2242).find((k) => r8d2242Level(k) >= 2)!
    expect(isR8D2242(hit)).toBe(true)
    expect(isR8D2242('nope')).toBe(false)
  })

  it('r8d2242Line 含文字', () => {
    const key = Object.keys(R8D2242)[0]
    expect(r8d2242Line(key)).toContain(r8d2242Of(key)!.text)
  })
})
