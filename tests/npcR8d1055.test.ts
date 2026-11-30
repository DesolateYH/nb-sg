import { describe, it, expect } from 'vitest'
import { R8D1055, r8d1055Of, r8d1055Line, r8d1055Level, isR8D1055, r8d1055Ids } from '../shared/social/npcR8d1055'

describe('NPC 侠义志', () => {
  it('每人都有侠义志记录', () => {
    for (const key of Object.keys(R8D1055)) {
      const v = r8d1055Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1055Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1055)[0]
    const v = r8d1055Of(key)!
    v.text = '污染'
    expect(r8d1055Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1055Of(bad)).toBeNull()
      expect(r8d1055Line(bad)).toBe('')
      expect(r8d1055Level(bad)).toBe(0)
      expect(isR8D1055(bad)).toBe(false)
    }
  })

  it('r8d1055Ids 与表键一致', () => {
    expect(r8d1055Ids()).toEqual(Object.keys(R8D1055))
  })

  it('r8d1055Level / isR8D1055 一致', () => {
    for (const key of Object.keys(R8D1055)) expect(r8d1055Level(key)).toBe(r8d1055Of(key)!.level)
    const hit = Object.keys(R8D1055).find((k) => r8d1055Level(k) >= 5)!
    expect(isR8D1055(hit)).toBe(true)
    expect(isR8D1055('nope')).toBe(false)
  })

  it('r8d1055Line 含文字', () => {
    const key = Object.keys(R8D1055)[0]
    expect(r8d1055Line(key)).toContain(r8d1055Of(key)!.text)
  })
})
