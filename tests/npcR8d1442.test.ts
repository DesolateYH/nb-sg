import { describe, it, expect } from 'vitest'
import { R8D1442, r8d1442Of, r8d1442Line, r8d1442Level, isR8D1442, r8d1442Ids } from '../shared/social/npcR8d1442'

describe('NPC 虚心思', () => {
  it('每人都有虚心思记录', () => {
    for (const key of Object.keys(R8D1442)) {
      const v = r8d1442Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1442Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1442)[0]
    const v = r8d1442Of(key)!
    v.text = '污染'
    expect(r8d1442Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1442Of(bad)).toBeNull()
      expect(r8d1442Line(bad)).toBe('')
      expect(r8d1442Level(bad)).toBe(0)
      expect(isR8D1442(bad)).toBe(false)
    }
  })

  it('r8d1442Ids 与表键一致', () => {
    expect(r8d1442Ids()).toEqual(Object.keys(R8D1442))
  })

  it('r8d1442Level / isR8D1442 一致', () => {
    for (const key of Object.keys(R8D1442)) expect(r8d1442Level(key)).toBe(r8d1442Of(key)!.level)
    const hit = Object.keys(R8D1442).find((k) => r8d1442Level(k) >= 2)!
    expect(isR8D1442(hit)).toBe(true)
    expect(isR8D1442('nope')).toBe(false)
  })

  it('r8d1442Line 含文字', () => {
    const key = Object.keys(R8D1442)[0]
    expect(r8d1442Line(key)).toContain(r8d1442Of(key)!.text)
  })
})
