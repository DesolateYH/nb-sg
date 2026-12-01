import { describe, it, expect } from 'vitest'
import { R8D2333, r8d2333Of, r8d2333Line, r8d2333Level, isR8D2333, r8d2333Ids } from '../shared/social/npcR8d2333'

describe('NPC 开朗魂', () => {
  it('每人都有开朗魂记录', () => {
    for (const key of Object.keys(R8D2333)) {
      const v = r8d2333Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2333Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2333)[0]
    const v = r8d2333Of(key)!
    v.text = '污染'
    expect(r8d2333Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2333Of(bad)).toBeNull()
      expect(r8d2333Line(bad)).toBe('')
      expect(r8d2333Level(bad)).toBe(0)
      expect(isR8D2333(bad)).toBe(false)
    }
  })

  it('r8d2333Ids 与表键一致', () => {
    expect(r8d2333Ids()).toEqual(Object.keys(R8D2333))
  })

  it('r8d2333Level / isR8D2333 一致', () => {
    for (const key of Object.keys(R8D2333)) expect(r8d2333Level(key)).toBe(r8d2333Of(key)!.level)
    const hit = Object.keys(R8D2333).find((k) => r8d2333Level(k) >= 3)!
    expect(isR8D2333(hit)).toBe(true)
    expect(isR8D2333('nope')).toBe(false)
  })

  it('r8d2333Line 含文字', () => {
    const key = Object.keys(R8D2333)[0]
    expect(r8d2333Line(key)).toContain(r8d2333Of(key)!.text)
  })
})
