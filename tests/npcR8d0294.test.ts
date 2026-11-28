import { describe, it, expect } from 'vitest'
import { R8D0294, r8d0294Of, r8d0294Line, r8d0294Level, isR8D0294, r8d0294Ids } from '../shared/social/npcR8d0294'

describe('NPC 慷慨性', () => {
  it('每人都有慷慨性记录', () => {
    for (const key of Object.keys(R8D0294)) {
      const v = r8d0294Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0294Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0294)[0]
    const v = r8d0294Of(key)!
    v.text = '污染'
    expect(r8d0294Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0294Of(bad)).toBeNull()
      expect(r8d0294Line(bad)).toBe('')
      expect(r8d0294Level(bad)).toBe(0)
      expect(isR8D0294(bad)).toBe(false)
    }
  })

  it('r8d0294Ids 与表键一致', () => {
    expect(r8d0294Ids()).toEqual(Object.keys(R8D0294))
  })

  it('r8d0294Level / isR8D0294 一致', () => {
    for (const key of Object.keys(R8D0294)) expect(r8d0294Level(key)).toBe(r8d0294Of(key)!.level)
    const hit = Object.keys(R8D0294).find((k) => r8d0294Level(k) >= 4)!
    expect(isR8D0294(hit)).toBe(true)
    expect(isR8D0294('nope')).toBe(false)
  })

  it('r8d0294Line 含文字', () => {
    const key = Object.keys(R8D0294)[0]
    expect(r8d0294Line(key)).toContain(r8d0294Of(key)!.text)
  })
})
