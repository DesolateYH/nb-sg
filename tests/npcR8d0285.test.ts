import { describe, it, expect } from 'vitest'
import { R8D0285, r8d0285Of, r8d0285Line, r8d0285Level, isR8D0285, r8d0285Ids } from '../shared/social/npcR8d0285'

describe('NPC 节俭性', () => {
  it('每人都有节俭性记录', () => {
    for (const key of Object.keys(R8D0285)) {
      const v = r8d0285Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0285Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0285)[0]
    const v = r8d0285Of(key)!
    v.text = '污染'
    expect(r8d0285Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0285Of(bad)).toBeNull()
      expect(r8d0285Line(bad)).toBe('')
      expect(r8d0285Level(bad)).toBe(0)
      expect(isR8D0285(bad)).toBe(false)
    }
  })

  it('r8d0285Ids 与表键一致', () => {
    expect(r8d0285Ids()).toEqual(Object.keys(R8D0285))
  })

  it('r8d0285Level / isR8D0285 一致', () => {
    for (const key of Object.keys(R8D0285)) expect(r8d0285Level(key)).toBe(r8d0285Of(key)!.level)
    const hit = Object.keys(R8D0285).find((k) => r8d0285Level(k) >= 5)!
    expect(isR8D0285(hit)).toBe(true)
    expect(isR8D0285('nope')).toBe(false)
  })

  it('r8d0285Line 含文字', () => {
    const key = Object.keys(R8D0285)[0]
    expect(r8d0285Line(key)).toContain(r8d0285Of(key)!.text)
  })
})
