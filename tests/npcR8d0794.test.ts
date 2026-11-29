import { describe, it, expect } from 'vitest'
import { R8D0794, r8d0794Of, r8d0794Line, r8d0794Level, isR8D0794, r8d0794Ids } from '../shared/social/npcR8d0794'

describe('NPC 慷慨骨', () => {
  it('每人都有慷慨骨记录', () => {
    for (const key of Object.keys(R8D0794)) {
      const v = r8d0794Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0794Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0794)[0]
    const v = r8d0794Of(key)!
    v.text = '污染'
    expect(r8d0794Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0794Of(bad)).toBeNull()
      expect(r8d0794Line(bad)).toBe('')
      expect(r8d0794Level(bad)).toBe(0)
      expect(isR8D0794(bad)).toBe(false)
    }
  })

  it('r8d0794Ids 与表键一致', () => {
    expect(r8d0794Ids()).toEqual(Object.keys(R8D0794))
  })

  it('r8d0794Level / isR8D0794 一致', () => {
    for (const key of Object.keys(R8D0794)) expect(r8d0794Level(key)).toBe(r8d0794Of(key)!.level)
    const hit = Object.keys(R8D0794).find((k) => r8d0794Level(k) >= 4)!
    expect(isR8D0794(hit)).toBe(true)
    expect(isR8D0794('nope')).toBe(false)
  })

  it('r8d0794Line 含文字', () => {
    const key = Object.keys(R8D0794)[0]
    expect(r8d0794Line(key)).toContain(r8d0794Of(key)!.text)
  })
})
