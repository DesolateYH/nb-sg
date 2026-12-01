import { describe, it, expect } from 'vitest'
import { R8D2788, r8d2788Of, r8d2788Line, r8d2788Level, isR8D2788, r8d2788Ids } from '../shared/social/npcR8d2788'

describe('NPC 清白朗', () => {
  it('每人都有清白朗记录', () => {
    for (const key of Object.keys(R8D2788)) {
      const v = r8d2788Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2788Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2788)[0]
    const v = r8d2788Of(key)!
    v.text = '污染'
    expect(r8d2788Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2788Of(bad)).toBeNull()
      expect(r8d2788Line(bad)).toBe('')
      expect(r8d2788Level(bad)).toBe(0)
      expect(isR8D2788(bad)).toBe(false)
    }
  })

  it('r8d2788Ids 与表键一致', () => {
    expect(r8d2788Ids()).toEqual(Object.keys(R8D2788))
  })

  it('r8d2788Level / isR8D2788 一致', () => {
    for (const key of Object.keys(R8D2788)) expect(r8d2788Level(key)).toBe(r8d2788Of(key)!.level)
    const hit = Object.keys(R8D2788).find((k) => r8d2788Level(k) >= 3)!
    expect(isR8D2788(hit)).toBe(true)
    expect(isR8D2788('nope')).toBe(false)
  })

  it('r8d2788Line 含文字', () => {
    const key = Object.keys(R8D2788)[0]
    expect(r8d2788Line(key)).toContain(r8d2788Of(key)!.text)
  })
})
