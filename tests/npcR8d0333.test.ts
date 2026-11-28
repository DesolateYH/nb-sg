import { describe, it, expect } from 'vitest'
import { R8D0333, r8d0333Of, r8d0333Line, r8d0333Level, isR8D0333, r8d0333Ids } from '../shared/social/npcR8d0333'

describe('NPC 开朗心', () => {
  it('每人都有开朗心记录', () => {
    for (const key of Object.keys(R8D0333)) {
      const v = r8d0333Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0333Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0333)[0]
    const v = r8d0333Of(key)!
    v.text = '污染'
    expect(r8d0333Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0333Of(bad)).toBeNull()
      expect(r8d0333Line(bad)).toBe('')
      expect(r8d0333Level(bad)).toBe(0)
      expect(isR8D0333(bad)).toBe(false)
    }
  })

  it('r8d0333Ids 与表键一致', () => {
    expect(r8d0333Ids()).toEqual(Object.keys(R8D0333))
  })

  it('r8d0333Level / isR8D0333 一致', () => {
    for (const key of Object.keys(R8D0333)) expect(r8d0333Level(key)).toBe(r8d0333Of(key)!.level)
    const hit = Object.keys(R8D0333).find((k) => r8d0333Level(k) >= 3)!
    expect(isR8D0333(hit)).toBe(true)
    expect(isR8D0333('nope')).toBe(false)
  })

  it('r8d0333Line 含文字', () => {
    const key = Object.keys(R8D0333)[0]
    expect(r8d0333Line(key)).toContain(r8d0333Of(key)!.text)
  })
})
