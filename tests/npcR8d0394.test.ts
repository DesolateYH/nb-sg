import { describe, it, expect } from 'vitest'
import { R8D0394, r8d0394Of, r8d0394Line, r8d0394Level, isR8D0394, r8d0394Ids } from '../shared/social/npcR8d0394'

describe('NPC 慷慨心', () => {
  it('每人都有慷慨心记录', () => {
    for (const key of Object.keys(R8D0394)) {
      const v = r8d0394Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0394Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0394)[0]
    const v = r8d0394Of(key)!
    v.text = '污染'
    expect(r8d0394Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0394Of(bad)).toBeNull()
      expect(r8d0394Line(bad)).toBe('')
      expect(r8d0394Level(bad)).toBe(0)
      expect(isR8D0394(bad)).toBe(false)
    }
  })

  it('r8d0394Ids 与表键一致', () => {
    expect(r8d0394Ids()).toEqual(Object.keys(R8D0394))
  })

  it('r8d0394Level / isR8D0394 一致', () => {
    for (const key of Object.keys(R8D0394)) expect(r8d0394Level(key)).toBe(r8d0394Of(key)!.level)
    const hit = Object.keys(R8D0394).find((k) => r8d0394Level(k) >= 4)!
    expect(isR8D0394(hit)).toBe(true)
    expect(isR8D0394('nope')).toBe(false)
  })

  it('r8d0394Line 含文字', () => {
    const key = Object.keys(R8D0394)[0]
    expect(r8d0394Line(key)).toContain(r8d0394Of(key)!.text)
  })
})
