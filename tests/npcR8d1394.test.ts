import { describe, it, expect } from 'vitest'
import { R8D1394, r8d1394Of, r8d1394Line, r8d1394Level, isR8D1394, r8d1394Ids } from '../shared/social/npcR8d1394'

describe('NPC 慷慨念', () => {
  it('每人都有慷慨念记录', () => {
    for (const key of Object.keys(R8D1394)) {
      const v = r8d1394Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1394Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1394)[0]
    const v = r8d1394Of(key)!
    v.text = '污染'
    expect(r8d1394Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1394Of(bad)).toBeNull()
      expect(r8d1394Line(bad)).toBe('')
      expect(r8d1394Level(bad)).toBe(0)
      expect(isR8D1394(bad)).toBe(false)
    }
  })

  it('r8d1394Ids 与表键一致', () => {
    expect(r8d1394Ids()).toEqual(Object.keys(R8D1394))
  })

  it('r8d1394Level / isR8D1394 一致', () => {
    for (const key of Object.keys(R8D1394)) expect(r8d1394Level(key)).toBe(r8d1394Of(key)!.level)
    const hit = Object.keys(R8D1394).find((k) => r8d1394Level(k) >= 4)!
    expect(isR8D1394(hit)).toBe(true)
    expect(isR8D1394('nope')).toBe(false)
  })

  it('r8d1394Line 含文字', () => {
    const key = Object.keys(R8D1394)[0]
    expect(r8d1394Line(key)).toContain(r8d1394Of(key)!.text)
  })
})
