import { describe, it, expect } from 'vitest'
import { R8D2442, r8d2442Of, r8d2442Line, r8d2442Level, isR8D2442, r8d2442Ids } from '../shared/social/npcR8d2442'

describe('NPC 虚心魄', () => {
  it('每人都有虚心魄记录', () => {
    for (const key of Object.keys(R8D2442)) {
      const v = r8d2442Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2442Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2442)[0]
    const v = r8d2442Of(key)!
    v.text = '污染'
    expect(r8d2442Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2442Of(bad)).toBeNull()
      expect(r8d2442Line(bad)).toBe('')
      expect(r8d2442Level(bad)).toBe(0)
      expect(isR8D2442(bad)).toBe(false)
    }
  })

  it('r8d2442Ids 与表键一致', () => {
    expect(r8d2442Ids()).toEqual(Object.keys(R8D2442))
  })

  it('r8d2442Level / isR8D2442 一致', () => {
    for (const key of Object.keys(R8D2442)) expect(r8d2442Level(key)).toBe(r8d2442Of(key)!.level)
    const hit = Object.keys(R8D2442).find((k) => r8d2442Level(k) >= 2)!
    expect(isR8D2442(hit)).toBe(true)
    expect(isR8D2442('nope')).toBe(false)
  })

  it('r8d2442Line 含文字', () => {
    const key = Object.keys(R8D2442)[0]
    expect(r8d2442Line(key)).toContain(r8d2442Of(key)!.text)
  })
})
