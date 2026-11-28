import { describe, it, expect } from 'vitest'
import { SYMPATHYDEPTHS, sympathyDepthOf, sympathyDepthLine, sympathyDepthLevel, isDeeplyEmpathetic, sympathyDepthIds } from '../shared/social/npcSympathyDepth'

describe('NPC 共情深度', () => {
  it('每人都有共情深度记录', () => {
    for (const key of Object.keys(SYMPATHYDEPTHS)) {
      const v = sympathyDepthOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sympathyDepthOf 返回副本，未知给 null', () => {
    const key = Object.keys(SYMPATHYDEPTHS)[0]
    const v = sympathyDepthOf(key)!
    v.text = '污染'
    expect(sympathyDepthOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sympathyDepthOf(bad)).toBeNull()
      expect(sympathyDepthLine(bad)).toBe('')
      expect(sympathyDepthLevel(bad)).toBe(0)
      expect(isDeeplyEmpathetic(bad)).toBe(false)
    }
  })

  it('sympathyDepthIds 与表键一致', () => {
    expect(sympathyDepthIds()).toEqual(Object.keys(SYMPATHYDEPTHS))
  })

  it('sympathyDepthLevel / isDeeplyEmpathetic 一致', () => {
    for (const key of Object.keys(SYMPATHYDEPTHS)) expect(sympathyDepthLevel(key)).toBe(sympathyDepthOf(key)!.level)
    const hit = Object.keys(SYMPATHYDEPTHS).find((k) => sympathyDepthLevel(k) >= 7)!
    expect(isDeeplyEmpathetic(hit)).toBe(true)
    expect(isDeeplyEmpathetic('nope')).toBe(false)
  })

  it('sympathyDepthLine 含文字', () => {
    const key = Object.keys(SYMPATHYDEPTHS)[0]
    expect(sympathyDepthLine(key)).toContain(sympathyDepthOf(key)!.text)
  })
})
