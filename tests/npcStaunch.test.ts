import { describe, it, expect } from 'vitest'
import { STAUNCHES, staunchOf, staunchLine, staunchLevel, isStaunch, staunchIds } from '../shared/social/npcStaunch'

describe('NPC 坚定', () => {
  it('每人都有坚定记录', () => {
    for (const key of Object.keys(STAUNCHES)) {
      const v = staunchOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('staunchOf 返回副本，未知给 null', () => {
    const key = Object.keys(STAUNCHES)[0]
    const v = staunchOf(key)!
    v.text = '污染'
    expect(staunchOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(staunchOf(bad)).toBeNull()
      expect(staunchLine(bad)).toBe('')
      expect(staunchLevel(bad)).toBe(0)
      expect(isStaunch(bad)).toBe(false)
    }
  })

  it('staunchIds 与表键一致', () => {
    expect(staunchIds()).toEqual(Object.keys(STAUNCHES))
  })

  it('staunchLevel / isStaunch 一致', () => {
    for (const key of Object.keys(STAUNCHES)) expect(staunchLevel(key)).toBe(staunchOf(key)!.level)
    const hit = Object.keys(STAUNCHES).find((k) => staunchLevel(k) >= 7)!
    expect(isStaunch(hit)).toBe(true)
    expect(isStaunch('nope')).toBe(false)
  })

  it('staunchLine 含文字', () => {
    const key = Object.keys(STAUNCHES)[0]
    expect(staunchLine(key)).toContain(staunchOf(key)!.text)
  })
})
