import { describe, it, expect } from 'vitest'
import { R8D0442, r8d0442Of, r8d0442Line, r8d0442Level, isR8D0442, r8d0442Ids } from '../shared/social/npcR8d0442'

describe('NPC 虚心气', () => {
  it('每人都有虚心气记录', () => {
    for (const key of Object.keys(R8D0442)) {
      const v = r8d0442Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0442Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0442)[0]
    const v = r8d0442Of(key)!
    v.text = '污染'
    expect(r8d0442Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0442Of(bad)).toBeNull()
      expect(r8d0442Line(bad)).toBe('')
      expect(r8d0442Level(bad)).toBe(0)
      expect(isR8D0442(bad)).toBe(false)
    }
  })

  it('r8d0442Ids 与表键一致', () => {
    expect(r8d0442Ids()).toEqual(Object.keys(R8D0442))
  })

  it('r8d0442Level / isR8D0442 一致', () => {
    for (const key of Object.keys(R8D0442)) expect(r8d0442Level(key)).toBe(r8d0442Of(key)!.level)
    const hit = Object.keys(R8D0442).find((k) => r8d0442Level(k) >= 2)!
    expect(isR8D0442(hit)).toBe(true)
    expect(isR8D0442('nope')).toBe(false)
  })

  it('r8d0442Line 含文字', () => {
    const key = Object.keys(R8D0442)[0]
    expect(r8d0442Line(key)).toContain(r8d0442Of(key)!.text)
  })
})
