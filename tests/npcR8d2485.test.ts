import { describe, it, expect } from 'vitest'
import { R8D2485, r8d2485Of, r8d2485Line, r8d2485Level, isR8D2485, r8d2485Ids } from '../shared/social/npcR8d2485'

describe('NPC 节俭魄', () => {
  it('每人都有节俭魄记录', () => {
    for (const key of Object.keys(R8D2485)) {
      const v = r8d2485Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2485Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2485)[0]
    const v = r8d2485Of(key)!
    v.text = '污染'
    expect(r8d2485Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2485Of(bad)).toBeNull()
      expect(r8d2485Line(bad)).toBe('')
      expect(r8d2485Level(bad)).toBe(0)
      expect(isR8D2485(bad)).toBe(false)
    }
  })

  it('r8d2485Ids 与表键一致', () => {
    expect(r8d2485Ids()).toEqual(Object.keys(R8D2485))
  })

  it('r8d2485Level / isR8D2485 一致', () => {
    for (const key of Object.keys(R8D2485)) expect(r8d2485Level(key)).toBe(r8d2485Of(key)!.level)
    const hit = Object.keys(R8D2485).find((k) => r8d2485Level(k) >= 5)!
    expect(isR8D2485(hit)).toBe(true)
    expect(isR8D2485('nope')).toBe(false)
  })

  it('r8d2485Line 含文字', () => {
    const key = Object.keys(R8D2485)[0]
    expect(r8d2485Line(key)).toContain(r8d2485Of(key)!.text)
  })
})
