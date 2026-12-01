import { describe, it, expect } from 'vitest'
import { R8D2294, r8d2294Of, r8d2294Line, r8d2294Level, isR8D2294, r8d2294Ids } from '../shared/social/npcR8d2294'

describe('NPC 慷慨态', () => {
  it('每人都有慷慨态记录', () => {
    for (const key of Object.keys(R8D2294)) {
      const v = r8d2294Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2294Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2294)[0]
    const v = r8d2294Of(key)!
    v.text = '污染'
    expect(r8d2294Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2294Of(bad)).toBeNull()
      expect(r8d2294Line(bad)).toBe('')
      expect(r8d2294Level(bad)).toBe(0)
      expect(isR8D2294(bad)).toBe(false)
    }
  })

  it('r8d2294Ids 与表键一致', () => {
    expect(r8d2294Ids()).toEqual(Object.keys(R8D2294))
  })

  it('r8d2294Level / isR8D2294 一致', () => {
    for (const key of Object.keys(R8D2294)) expect(r8d2294Level(key)).toBe(r8d2294Of(key)!.level)
    const hit = Object.keys(R8D2294).find((k) => r8d2294Level(k) >= 4)!
    expect(isR8D2294(hit)).toBe(true)
    expect(isR8D2294('nope')).toBe(false)
  })

  it('r8d2294Line 含文字', () => {
    const key = Object.keys(R8D2294)[0]
    expect(r8d2294Line(key)).toContain(r8d2294Of(key)!.text)
  })
})
