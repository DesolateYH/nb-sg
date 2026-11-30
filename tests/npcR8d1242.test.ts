import { describe, it, expect } from 'vitest'
import { R8D1242, r8d1242Of, r8d1242Line, r8d1242Level, isR8D1242, r8d1242Ids } from '../shared/social/npcR8d1242'

describe('NPC 虚心意', () => {
  it('每人都有虚心意记录', () => {
    for (const key of Object.keys(R8D1242)) {
      const v = r8d1242Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1242Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1242)[0]
    const v = r8d1242Of(key)!
    v.text = '污染'
    expect(r8d1242Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1242Of(bad)).toBeNull()
      expect(r8d1242Line(bad)).toBe('')
      expect(r8d1242Level(bad)).toBe(0)
      expect(isR8D1242(bad)).toBe(false)
    }
  })

  it('r8d1242Ids 与表键一致', () => {
    expect(r8d1242Ids()).toEqual(Object.keys(R8D1242))
  })

  it('r8d1242Level / isR8D1242 一致', () => {
    for (const key of Object.keys(R8D1242)) expect(r8d1242Level(key)).toBe(r8d1242Of(key)!.level)
    const hit = Object.keys(R8D1242).find((k) => r8d1242Level(k) >= 2)!
    expect(isR8D1242(hit)).toBe(true)
    expect(isR8D1242('nope')).toBe(false)
  })

  it('r8d1242Line 含文字', () => {
    const key = Object.keys(R8D1242)[0]
    expect(r8d1242Line(key)).toContain(r8d1242Of(key)!.text)
  })
})
