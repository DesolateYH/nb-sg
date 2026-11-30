import { describe, it, expect } from 'vitest'
import { R8D1794, r8d1794Of, r8d1794Line, r8d1794Level, isR8D1794, r8d1794Ids } from '../shared/social/npcR8d1794'

describe('NPC 慷慨品', () => {
  it('每人都有慷慨品记录', () => {
    for (const key of Object.keys(R8D1794)) {
      const v = r8d1794Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1794Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1794)[0]
    const v = r8d1794Of(key)!
    v.text = '污染'
    expect(r8d1794Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1794Of(bad)).toBeNull()
      expect(r8d1794Line(bad)).toBe('')
      expect(r8d1794Level(bad)).toBe(0)
      expect(isR8D1794(bad)).toBe(false)
    }
  })

  it('r8d1794Ids 与表键一致', () => {
    expect(r8d1794Ids()).toEqual(Object.keys(R8D1794))
  })

  it('r8d1794Level / isR8D1794 一致', () => {
    for (const key of Object.keys(R8D1794)) expect(r8d1794Level(key)).toBe(r8d1794Of(key)!.level)
    const hit = Object.keys(R8D1794).find((k) => r8d1794Level(k) >= 4)!
    expect(isR8D1794(hit)).toBe(true)
    expect(isR8D1794('nope')).toBe(false)
  })

  it('r8d1794Line 含文字', () => {
    const key = Object.keys(R8D1794)[0]
    expect(r8d1794Line(key)).toContain(r8d1794Of(key)!.text)
  })
})
