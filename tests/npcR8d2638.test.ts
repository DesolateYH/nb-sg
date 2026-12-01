import { describe, it, expect } from 'vitest'
import { R8D2638, r8d2638Of, r8d2638Line, r8d2638Level, isR8D2638, r8d2638Ids } from '../shared/social/npcR8d2638'

describe('NPC 和善韧', () => {
  it('每人都有和善韧记录', () => {
    for (const key of Object.keys(R8D2638)) {
      const v = r8d2638Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2638Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2638)[0]
    const v = r8d2638Of(key)!
    v.text = '污染'
    expect(r8d2638Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2638Of(bad)).toBeNull()
      expect(r8d2638Line(bad)).toBe('')
      expect(r8d2638Level(bad)).toBe(0)
      expect(isR8D2638(bad)).toBe(false)
    }
  })

  it('r8d2638Ids 与表键一致', () => {
    expect(r8d2638Ids()).toEqual(Object.keys(R8D2638))
  })

  it('r8d2638Level / isR8D2638 一致', () => {
    for (const key of Object.keys(R8D2638)) expect(r8d2638Level(key)).toBe(r8d2638Of(key)!.level)
    const hit = Object.keys(R8D2638).find((k) => r8d2638Level(k) >= 3)!
    expect(isR8D2638(hit)).toBe(true)
    expect(isR8D2638('nope')).toBe(false)
  })

  it('r8d2638Line 含文字', () => {
    const key = Object.keys(R8D2638)[0]
    expect(r8d2638Line(key)).toContain(r8d2638Of(key)!.text)
  })
})
