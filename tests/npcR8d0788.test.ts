import { describe, it, expect } from 'vitest'
import { R8D0788, r8d0788Of, r8d0788Line, r8d0788Level, isR8D0788, r8d0788Ids } from '../shared/social/npcR8d0788'

describe('NPC 清白骨', () => {
  it('每人都有清白骨记录', () => {
    for (const key of Object.keys(R8D0788)) {
      const v = r8d0788Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0788Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0788)[0]
    const v = r8d0788Of(key)!
    v.text = '污染'
    expect(r8d0788Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0788Of(bad)).toBeNull()
      expect(r8d0788Line(bad)).toBe('')
      expect(r8d0788Level(bad)).toBe(0)
      expect(isR8D0788(bad)).toBe(false)
    }
  })

  it('r8d0788Ids 与表键一致', () => {
    expect(r8d0788Ids()).toEqual(Object.keys(R8D0788))
  })

  it('r8d0788Level / isR8D0788 一致', () => {
    for (const key of Object.keys(R8D0788)) expect(r8d0788Level(key)).toBe(r8d0788Of(key)!.level)
    const hit = Object.keys(R8D0788).find((k) => r8d0788Level(k) >= 3)!
    expect(isR8D0788(hit)).toBe(true)
    expect(isR8D0788('nope')).toBe(false)
  })

  it('r8d0788Line 含文字', () => {
    const key = Object.keys(R8D0788)[0]
    expect(r8d0788Line(key)).toContain(r8d0788Of(key)!.text)
  })
})
