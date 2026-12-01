import { describe, it, expect } from 'vitest'
import { R8D2394, r8d2394Of, r8d2394Line, r8d2394Level, isR8D2394, r8d2394Ids } from '../shared/social/npcR8d2394'

describe('NPC 慷慨魂', () => {
  it('每人都有慷慨魂记录', () => {
    for (const key of Object.keys(R8D2394)) {
      const v = r8d2394Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2394Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2394)[0]
    const v = r8d2394Of(key)!
    v.text = '污染'
    expect(r8d2394Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2394Of(bad)).toBeNull()
      expect(r8d2394Line(bad)).toBe('')
      expect(r8d2394Level(bad)).toBe(0)
      expect(isR8D2394(bad)).toBe(false)
    }
  })

  it('r8d2394Ids 与表键一致', () => {
    expect(r8d2394Ids()).toEqual(Object.keys(R8D2394))
  })

  it('r8d2394Level / isR8D2394 一致', () => {
    for (const key of Object.keys(R8D2394)) expect(r8d2394Level(key)).toBe(r8d2394Of(key)!.level)
    const hit = Object.keys(R8D2394).find((k) => r8d2394Level(k) >= 4)!
    expect(isR8D2394(hit)).toBe(true)
    expect(isR8D2394('nope')).toBe(false)
  })

  it('r8d2394Line 含文字', () => {
    const key = Object.keys(R8D2394)[0]
    expect(r8d2394Line(key)).toContain(r8d2394Of(key)!.text)
  })
})
