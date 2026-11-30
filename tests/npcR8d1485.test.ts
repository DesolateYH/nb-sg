import { describe, it, expect } from 'vitest'
import { R8D1485, r8d1485Of, r8d1485Line, r8d1485Level, isR8D1485, r8d1485Ids } from '../shared/social/npcR8d1485'

describe('NPC 节俭思', () => {
  it('每人都有节俭思记录', () => {
    for (const key of Object.keys(R8D1485)) {
      const v = r8d1485Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1485Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1485)[0]
    const v = r8d1485Of(key)!
    v.text = '污染'
    expect(r8d1485Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1485Of(bad)).toBeNull()
      expect(r8d1485Line(bad)).toBe('')
      expect(r8d1485Level(bad)).toBe(0)
      expect(isR8D1485(bad)).toBe(false)
    }
  })

  it('r8d1485Ids 与表键一致', () => {
    expect(r8d1485Ids()).toEqual(Object.keys(R8D1485))
  })

  it('r8d1485Level / isR8D1485 一致', () => {
    for (const key of Object.keys(R8D1485)) expect(r8d1485Level(key)).toBe(r8d1485Of(key)!.level)
    const hit = Object.keys(R8D1485).find((k) => r8d1485Level(k) >= 5)!
    expect(isR8D1485(hit)).toBe(true)
    expect(isR8D1485('nope')).toBe(false)
  })

  it('r8d1485Line 含文字', () => {
    const key = Object.keys(R8D1485)[0]
    expect(r8d1485Line(key)).toContain(r8d1485Of(key)!.text)
  })
})
