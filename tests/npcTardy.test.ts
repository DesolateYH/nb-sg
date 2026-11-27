import { describe, it, expect } from 'vitest'
import { TARDIES, tardyOf, tardyLine, tardyLevel, isTardy, tardyIds } from '../shared/social/npcTardy'

describe('NPC 拖拉', () => {
  it('每人都有拖拉记录', () => {
    for (const key of Object.keys(TARDIES)) {
      const v = tardyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('tardyOf 返回副本，未知给 null', () => {
    const key = Object.keys(TARDIES)[0]
    const v = tardyOf(key)!
    v.text = '污染'
    expect(tardyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tardyOf(bad)).toBeNull()
      expect(tardyLine(bad)).toBe('')
      expect(tardyLevel(bad)).toBe(0)
      expect(isTardy(bad)).toBe(false)
    }
  })

  it('tardyIds 与表键一致', () => {
    expect(tardyIds()).toEqual(Object.keys(TARDIES))
  })

  it('tardyLevel / isTardy 一致', () => {
    for (const key of Object.keys(TARDIES)) expect(tardyLevel(key)).toBe(tardyOf(key)!.level)
    const hit = Object.keys(TARDIES).find((k) => tardyLevel(k) >= 6)!
    expect(isTardy(hit)).toBe(true)
    expect(isTardy('nope')).toBe(false)
  })

  it('tardyLine 含文字', () => {
    const key = Object.keys(TARDIES)[0]
    expect(tardyLine(key)).toContain(tardyOf(key)!.text)
  })
})
