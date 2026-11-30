import { describe, it, expect } from 'vitest'
import { R8D1306, r8d1306Of, r8d1306Line, r8d1306Level, isR8D1306, r8d1306Ids } from '../shared/social/npcR8d1306'

describe('NPC 果敢念', () => {
  it('每人都有果敢念记录', () => {
    for (const key of Object.keys(R8D1306)) {
      const v = r8d1306Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1306Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1306)[0]
    const v = r8d1306Of(key)!
    v.text = '污染'
    expect(r8d1306Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1306Of(bad)).toBeNull()
      expect(r8d1306Line(bad)).toBe('')
      expect(r8d1306Level(bad)).toBe(0)
      expect(isR8D1306(bad)).toBe(false)
    }
  })

  it('r8d1306Ids 与表键一致', () => {
    expect(r8d1306Ids()).toEqual(Object.keys(R8D1306))
  })

  it('r8d1306Level / isR8D1306 一致', () => {
    for (const key of Object.keys(R8D1306)) expect(r8d1306Level(key)).toBe(r8d1306Of(key)!.level)
    const hit = Object.keys(R8D1306).find((k) => r8d1306Level(k) >= 1)!
    expect(isR8D1306(hit)).toBe(true)
    expect(isR8D1306('nope')).toBe(false)
  })

  it('r8d1306Line 含文字', () => {
    const key = Object.keys(R8D1306)[0]
    expect(r8d1306Line(key)).toContain(r8d1306Of(key)!.text)
  })
})
