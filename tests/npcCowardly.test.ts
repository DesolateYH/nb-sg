import { describe, it, expect } from 'vitest'
import { COWARDLIES, cowardlyOf, cowardlyLine, cowardlyLevel, isCowardly, cowardlyIds } from '../shared/social/npcCowardly'

describe('NPC 懦弱', () => {
  it('每人都有懦弱记录', () => {
    for (const key of Object.keys(COWARDLIES)) {
      const v = cowardlyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cowardlyOf 返回副本，未知给 null', () => {
    const key = Object.keys(COWARDLIES)[0]
    const v = cowardlyOf(key)!
    v.text = '污染'
    expect(cowardlyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cowardlyOf(bad)).toBeNull()
      expect(cowardlyLine(bad)).toBe('')
      expect(cowardlyLevel(bad)).toBe(0)
      expect(isCowardly(bad)).toBe(false)
    }
  })

  it('cowardlyIds 与表键一致', () => {
    expect(cowardlyIds()).toEqual(Object.keys(COWARDLIES))
  })

  it('cowardlyLevel / isCowardly 一致', () => {
    for (const key of Object.keys(COWARDLIES)) expect(cowardlyLevel(key)).toBe(cowardlyOf(key)!.level)
    const hit = Object.keys(COWARDLIES).find((k) => cowardlyLevel(k) >= 6)!
    expect(isCowardly(hit)).toBe(true)
    expect(isCowardly('nope')).toBe(false)
  })

  it('cowardlyLine 含文字', () => {
    const key = Object.keys(COWARDLIES)[0]
    expect(cowardlyLine(key)).toContain(cowardlyOf(key)!.text)
  })
})
