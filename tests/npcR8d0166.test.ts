import { describe, it, expect } from 'vitest'
import { R8D0166, r8d0166Of, r8d0166Line, r8d0166Level, isR8D0166, r8d0166Ids } from '../shared/social/npcR8d0166'

describe('NPC 自强感', () => {
  it('每人都有自强感记录', () => {
    for (const key of Object.keys(R8D0166)) {
      const v = r8d0166Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0166Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0166)[0]
    const v = r8d0166Of(key)!
    v.text = '污染'
    expect(r8d0166Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0166Of(bad)).toBeNull()
      expect(r8d0166Line(bad)).toBe('')
      expect(r8d0166Level(bad)).toBe(0)
      expect(isR8D0166(bad)).toBe(false)
    }
  })

  it('r8d0166Ids 与表键一致', () => {
    expect(r8d0166Ids()).toEqual(Object.keys(R8D0166))
  })

  it('r8d0166Level / isR8D0166 一致', () => {
    for (const key of Object.keys(R8D0166)) expect(r8d0166Level(key)).toBe(r8d0166Of(key)!.level)
    const hit = Object.keys(R8D0166).find((k) => r8d0166Level(k) >= 1)!
    expect(isR8D0166(hit)).toBe(true)
    expect(isR8D0166('nope')).toBe(false)
  })

  it('r8d0166Line 含文字', () => {
    const key = Object.keys(R8D0166)[0]
    expect(r8d0166Line(key)).toContain(r8d0166Of(key)!.text)
  })
})
