import { describe, it, expect } from 'vitest'
import { R8D0620, r8d0620Of, r8d0620Line, r8d0620Level, isR8D0620, r8d0620Ids } from '../shared/social/npcR8d0620'

describe('NPC 刻苦韵', () => {
  it('每人都有刻苦韵记录', () => {
    for (const key of Object.keys(R8D0620)) {
      const v = r8d0620Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0620Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0620)[0]
    const v = r8d0620Of(key)!
    v.text = '污染'
    expect(r8d0620Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0620Of(bad)).toBeNull()
      expect(r8d0620Line(bad)).toBe('')
      expect(r8d0620Level(bad)).toBe(0)
      expect(isR8D0620(bad)).toBe(false)
    }
  })

  it('r8d0620Ids 与表键一致', () => {
    expect(r8d0620Ids()).toEqual(Object.keys(R8D0620))
  })

  it('r8d0620Level / isR8D0620 一致', () => {
    for (const key of Object.keys(R8D0620)) expect(r8d0620Level(key)).toBe(r8d0620Of(key)!.level)
    const hit = Object.keys(R8D0620).find((k) => r8d0620Level(k) >= 5)!
    expect(isR8D0620(hit)).toBe(true)
    expect(isR8D0620('nope')).toBe(false)
  })

  it('r8d0620Line 含文字', () => {
    const key = Object.keys(R8D0620)[0]
    expect(r8d0620Line(key)).toContain(r8d0620Of(key)!.text)
  })
})
