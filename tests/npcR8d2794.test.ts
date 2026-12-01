import { describe, it, expect } from 'vitest'
import { R8D2794, r8d2794Of, r8d2794Line, r8d2794Level, isR8D2794, r8d2794Ids } from '../shared/social/npcR8d2794'

describe('NPC 慷慨朗', () => {
  it('每人都有慷慨朗记录', () => {
    for (const key of Object.keys(R8D2794)) {
      const v = r8d2794Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2794Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2794)[0]
    const v = r8d2794Of(key)!
    v.text = '污染'
    expect(r8d2794Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2794Of(bad)).toBeNull()
      expect(r8d2794Line(bad)).toBe('')
      expect(r8d2794Level(bad)).toBe(0)
      expect(isR8D2794(bad)).toBe(false)
    }
  })

  it('r8d2794Ids 与表键一致', () => {
    expect(r8d2794Ids()).toEqual(Object.keys(R8D2794))
  })

  it('r8d2794Level / isR8D2794 一致', () => {
    for (const key of Object.keys(R8D2794)) expect(r8d2794Level(key)).toBe(r8d2794Of(key)!.level)
    const hit = Object.keys(R8D2794).find((k) => r8d2794Level(k) >= 4)!
    expect(isR8D2794(hit)).toBe(true)
    expect(isR8D2794('nope')).toBe(false)
  })

  it('r8d2794Line 含文字', () => {
    const key = Object.keys(R8D2794)[0]
    expect(r8d2794Line(key)).toContain(r8d2794Of(key)!.text)
  })
})
