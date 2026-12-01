import { describe, it, expect } from 'vitest'
import { R8D2529, r8d2529Of, r8d2529Line, r8d2529Level, isR8D2529, r8d2529Ids } from '../shared/social/npcR8d2529'

describe('NPC 忠厚锐', () => {
  it('每人都有忠厚锐记录', () => {
    for (const key of Object.keys(R8D2529)) {
      const v = r8d2529Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2529Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2529)[0]
    const v = r8d2529Of(key)!
    v.text = '污染'
    expect(r8d2529Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2529Of(bad)).toBeNull()
      expect(r8d2529Line(bad)).toBe('')
      expect(r8d2529Level(bad)).toBe(0)
      expect(isR8D2529(bad)).toBe(false)
    }
  })

  it('r8d2529Ids 与表键一致', () => {
    expect(r8d2529Ids()).toEqual(Object.keys(R8D2529))
  })

  it('r8d2529Level / isR8D2529 一致', () => {
    for (const key of Object.keys(R8D2529)) expect(r8d2529Level(key)).toBe(r8d2529Of(key)!.level)
    const hit = Object.keys(R8D2529).find((k) => r8d2529Level(k) >= 4)!
    expect(isR8D2529(hit)).toBe(true)
    expect(isR8D2529('nope')).toBe(false)
  })

  it('r8d2529Line 含文字', () => {
    const key = Object.keys(R8D2529)[0]
    expect(r8d2529Line(key)).toContain(r8d2529Of(key)!.text)
  })
})
