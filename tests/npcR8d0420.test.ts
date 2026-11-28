import { describe, it, expect } from 'vitest'
import { R8D0420, r8d0420Of, r8d0420Line, r8d0420Level, isR8D0420, r8d0420Ids } from '../shared/social/npcR8d0420'

describe('NPC 刻苦气', () => {
  it('每人都有刻苦气记录', () => {
    for (const key of Object.keys(R8D0420)) {
      const v = r8d0420Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0420Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0420)[0]
    const v = r8d0420Of(key)!
    v.text = '污染'
    expect(r8d0420Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0420Of(bad)).toBeNull()
      expect(r8d0420Line(bad)).toBe('')
      expect(r8d0420Level(bad)).toBe(0)
      expect(isR8D0420(bad)).toBe(false)
    }
  })

  it('r8d0420Ids 与表键一致', () => {
    expect(r8d0420Ids()).toEqual(Object.keys(R8D0420))
  })

  it('r8d0420Level / isR8D0420 一致', () => {
    for (const key of Object.keys(R8D0420)) expect(r8d0420Level(key)).toBe(r8d0420Of(key)!.level)
    const hit = Object.keys(R8D0420).find((k) => r8d0420Level(k) >= 5)!
    expect(isR8D0420(hit)).toBe(true)
    expect(isR8D0420('nope')).toBe(false)
  })

  it('r8d0420Line 含文字', () => {
    const key = Object.keys(R8D0420)[0]
    expect(r8d0420Line(key)).toContain(r8d0420Of(key)!.text)
  })
})
