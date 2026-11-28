import { describe, it, expect } from 'vitest'
import { R8D0308, r8d0308Of, r8d0308Line, r8d0308Level, isR8D0308, r8d0308Ids } from '../shared/social/npcR8d0308'

describe('NPC 沉稳心', () => {
  it('每人都有沉稳心记录', () => {
    for (const key of Object.keys(R8D0308)) {
      const v = r8d0308Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0308Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0308)[0]
    const v = r8d0308Of(key)!
    v.text = '污染'
    expect(r8d0308Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0308Of(bad)).toBeNull()
      expect(r8d0308Line(bad)).toBe('')
      expect(r8d0308Level(bad)).toBe(0)
      expect(isR8D0308(bad)).toBe(false)
    }
  })

  it('r8d0308Ids 与表键一致', () => {
    expect(r8d0308Ids()).toEqual(Object.keys(R8D0308))
  })

  it('r8d0308Level / isR8D0308 一致', () => {
    for (const key of Object.keys(R8D0308)) expect(r8d0308Level(key)).toBe(r8d0308Of(key)!.level)
    const hit = Object.keys(R8D0308).find((k) => r8d0308Level(k) >= 3)!
    expect(isR8D0308(hit)).toBe(true)
    expect(isR8D0308('nope')).toBe(false)
  })

  it('r8d0308Line 含文字', () => {
    const key = Object.keys(R8D0308)[0]
    expect(r8d0308Line(key)).toContain(r8d0308Of(key)!.text)
  })
})
