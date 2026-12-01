import { describe, it, expect } from 'vitest'
import { R8D2961, r8d2961Of, r8d2961Line, r8d2961Level, isR8D2961, r8d2961Ids } from '../shared/social/npcR8d2961'

describe('NPC 幽默穆', () => {
  it('每人都有幽默穆记录', () => {
    for (const key of Object.keys(R8D2961)) {
      const v = r8d2961Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2961Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2961)[0]
    const v = r8d2961Of(key)!
    v.text = '污染'
    expect(r8d2961Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2961Of(bad)).toBeNull()
      expect(r8d2961Line(bad)).toBe('')
      expect(r8d2961Level(bad)).toBe(0)
      expect(isR8D2961(bad)).toBe(false)
    }
  })

  it('r8d2961Ids 与表键一致', () => {
    expect(r8d2961Ids()).toEqual(Object.keys(R8D2961))
  })

  it('r8d2961Level / isR8D2961 一致', () => {
    for (const key of Object.keys(R8D2961)) expect(r8d2961Level(key)).toBe(r8d2961Of(key)!.level)
    const hit = Object.keys(R8D2961).find((k) => r8d2961Level(k) >= 1)!
    expect(isR8D2961(hit)).toBe(true)
    expect(isR8D2961('nope')).toBe(false)
  })

  it('r8d2961Line 含文字', () => {
    const key = Object.keys(R8D2961)[0]
    expect(r8d2961Line(key)).toContain(r8d2961Of(key)!.text)
  })
})
