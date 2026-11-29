import { describe, it, expect } from 'vitest'
import { R8D0829, r8d0829Of, r8d0829Line, r8d0829Level, isR8D0829, r8d0829Ids } from '../shared/social/npcR8d0829'

describe('NPC 忠厚胆', () => {
  it('每人都有忠厚胆记录', () => {
    for (const key of Object.keys(R8D0829)) {
      const v = r8d0829Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0829Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0829)[0]
    const v = r8d0829Of(key)!
    v.text = '污染'
    expect(r8d0829Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0829Of(bad)).toBeNull()
      expect(r8d0829Line(bad)).toBe('')
      expect(r8d0829Level(bad)).toBe(0)
      expect(isR8D0829(bad)).toBe(false)
    }
  })

  it('r8d0829Ids 与表键一致', () => {
    expect(r8d0829Ids()).toEqual(Object.keys(R8D0829))
  })

  it('r8d0829Level / isR8D0829 一致', () => {
    for (const key of Object.keys(R8D0829)) expect(r8d0829Level(key)).toBe(r8d0829Of(key)!.level)
    const hit = Object.keys(R8D0829).find((k) => r8d0829Level(k) >= 4)!
    expect(isR8D0829(hit)).toBe(true)
    expect(isR8D0829('nope')).toBe(false)
  })

  it('r8d0829Line 含文字', () => {
    const key = Object.keys(R8D0829)[0]
    expect(r8d0829Line(key)).toContain(r8d0829Of(key)!.text)
  })
})
