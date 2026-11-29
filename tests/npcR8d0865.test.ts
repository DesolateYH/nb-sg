import { describe, it, expect } from 'vitest'
import { R8D0865, r8d0865Of, r8d0865Line, r8d0865Level, isR8D0865, r8d0865Ids } from '../shared/social/npcR8d0865'

describe('NPC 自信胆', () => {
  it('每人都有自信胆记录', () => {
    for (const key of Object.keys(R8D0865)) {
      const v = r8d0865Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0865Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0865)[0]
    const v = r8d0865Of(key)!
    v.text = '污染'
    expect(r8d0865Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0865Of(bad)).toBeNull()
      expect(r8d0865Line(bad)).toBe('')
      expect(r8d0865Level(bad)).toBe(0)
      expect(isR8D0865(bad)).toBe(false)
    }
  })

  it('r8d0865Ids 与表键一致', () => {
    expect(r8d0865Ids()).toEqual(Object.keys(R8D0865))
  })

  it('r8d0865Level / isR8D0865 一致', () => {
    for (const key of Object.keys(R8D0865)) expect(r8d0865Level(key)).toBe(r8d0865Of(key)!.level)
    const hit = Object.keys(R8D0865).find((k) => r8d0865Level(k) >= 5)!
    expect(isR8D0865(hit)).toBe(true)
    expect(isR8D0865('nope')).toBe(false)
  })

  it('r8d0865Line 含文字', () => {
    const key = Object.keys(R8D0865)[0]
    expect(r8d0865Line(key)).toContain(r8d0865Of(key)!.text)
  })
})
