import { describe, it, expect } from 'vitest'
import { R8D0893, r8d0893Of, r8d0893Line, r8d0893Level, isR8D0893, r8d0893Ids } from '../shared/social/npcR8d0893'

describe('NPC 无私胆', () => {
  it('每人都有无私胆记录', () => {
    for (const key of Object.keys(R8D0893)) {
      const v = r8d0893Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0893Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0893)[0]
    const v = r8d0893Of(key)!
    v.text = '污染'
    expect(r8d0893Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0893Of(bad)).toBeNull()
      expect(r8d0893Line(bad)).toBe('')
      expect(r8d0893Level(bad)).toBe(0)
      expect(isR8D0893(bad)).toBe(false)
    }
  })

  it('r8d0893Ids 与表键一致', () => {
    expect(r8d0893Ids()).toEqual(Object.keys(R8D0893))
  })

  it('r8d0893Level / isR8D0893 一致', () => {
    for (const key of Object.keys(R8D0893)) expect(r8d0893Level(key)).toBe(r8d0893Of(key)!.level)
    const hit = Object.keys(R8D0893).find((k) => r8d0893Level(k) >= 3)!
    expect(isR8D0893(hit)).toBe(true)
    expect(isR8D0893('nope')).toBe(false)
  })

  it('r8d0893Line 含文字', () => {
    const key = Object.keys(R8D0893)[0]
    expect(r8d0893Line(key)).toContain(r8d0893Of(key)!.text)
  })
})
