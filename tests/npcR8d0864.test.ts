import { describe, it, expect } from 'vitest'
import { R8D0864, r8d0864Of, r8d0864Line, r8d0864Level, isR8D0864, r8d0864Ids } from '../shared/social/npcR8d0864'

describe('NPC 滑稽胆', () => {
  it('每人都有滑稽胆记录', () => {
    for (const key of Object.keys(R8D0864)) {
      const v = r8d0864Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0864Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0864)[0]
    const v = r8d0864Of(key)!
    v.text = '污染'
    expect(r8d0864Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0864Of(bad)).toBeNull()
      expect(r8d0864Line(bad)).toBe('')
      expect(r8d0864Level(bad)).toBe(0)
      expect(isR8D0864(bad)).toBe(false)
    }
  })

  it('r8d0864Ids 与表键一致', () => {
    expect(r8d0864Ids()).toEqual(Object.keys(R8D0864))
  })

  it('r8d0864Level / isR8D0864 一致', () => {
    for (const key of Object.keys(R8D0864)) expect(r8d0864Level(key)).toBe(r8d0864Of(key)!.level)
    const hit = Object.keys(R8D0864).find((k) => r8d0864Level(k) >= 4)!
    expect(isR8D0864(hit)).toBe(true)
    expect(isR8D0864('nope')).toBe(false)
  })

  it('r8d0864Line 含文字', () => {
    const key = Object.keys(R8D0864)[0]
    expect(r8d0864Line(key)).toContain(r8d0864Of(key)!.text)
  })
})
