import { describe, it, expect } from 'vitest'
import { R8D0305, r8d0305Of, r8d0305Line, r8d0305Level, isR8D0305, r8d0305Ids } from '../shared/social/npcR8d0305'

describe('NPC 敏锐心', () => {
  it('每人都有敏锐心记录', () => {
    for (const key of Object.keys(R8D0305)) {
      const v = r8d0305Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0305Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0305)[0]
    const v = r8d0305Of(key)!
    v.text = '污染'
    expect(r8d0305Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0305Of(bad)).toBeNull()
      expect(r8d0305Line(bad)).toBe('')
      expect(r8d0305Level(bad)).toBe(0)
      expect(isR8D0305(bad)).toBe(false)
    }
  })

  it('r8d0305Ids 与表键一致', () => {
    expect(r8d0305Ids()).toEqual(Object.keys(R8D0305))
  })

  it('r8d0305Level / isR8D0305 一致', () => {
    for (const key of Object.keys(R8D0305)) expect(r8d0305Level(key)).toBe(r8d0305Of(key)!.level)
    const hit = Object.keys(R8D0305).find((k) => r8d0305Level(k) >= 5)!
    expect(isR8D0305(hit)).toBe(true)
    expect(isR8D0305('nope')).toBe(false)
  })

  it('r8d0305Line 含文字', () => {
    const key = Object.keys(R8D0305)[0]
    expect(r8d0305Line(key)).toContain(r8d0305Of(key)!.text)
  })
})
