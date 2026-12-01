import { describe, it, expect } from 'vitest'
import { R8D2305, r8d2305Of, r8d2305Line, r8d2305Level, isR8D2305, r8d2305Ids } from '../shared/social/npcR8d2305'

describe('NPC 敏锐魂', () => {
  it('每人都有敏锐魂记录', () => {
    for (const key of Object.keys(R8D2305)) {
      const v = r8d2305Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2305Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2305)[0]
    const v = r8d2305Of(key)!
    v.text = '污染'
    expect(r8d2305Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2305Of(bad)).toBeNull()
      expect(r8d2305Line(bad)).toBe('')
      expect(r8d2305Level(bad)).toBe(0)
      expect(isR8D2305(bad)).toBe(false)
    }
  })

  it('r8d2305Ids 与表键一致', () => {
    expect(r8d2305Ids()).toEqual(Object.keys(R8D2305))
  })

  it('r8d2305Level / isR8D2305 一致', () => {
    for (const key of Object.keys(R8D2305)) expect(r8d2305Level(key)).toBe(r8d2305Of(key)!.level)
    const hit = Object.keys(R8D2305).find((k) => r8d2305Level(k) >= 5)!
    expect(isR8D2305(hit)).toBe(true)
    expect(isR8D2305('nope')).toBe(false)
  })

  it('r8d2305Line 含文字', () => {
    const key = Object.keys(R8D2305)[0]
    expect(r8d2305Line(key)).toContain(r8d2305Of(key)!.text)
  })
})
