import { describe, it, expect } from 'vitest'
import { DELICATES, delicateOf, delicateLine, delicateLevel, isDelicate, delicateIds } from '../shared/social/npcDelicate'

describe('NPC 娇气', () => {
  it('每人都有娇气记录', () => {
    for (const key of Object.keys(DELICATES)) {
      const v = delicateOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('delicateOf 返回副本，未知给 null', () => {
    const key = Object.keys(DELICATES)[0]
    const v = delicateOf(key)!
    v.text = '污染'
    expect(delicateOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(delicateOf(bad)).toBeNull()
      expect(delicateLine(bad)).toBe('')
      expect(delicateLevel(bad)).toBe(0)
      expect(isDelicate(bad)).toBe(false)
    }
  })

  it('delicateIds 与表键一致', () => {
    expect(delicateIds()).toEqual(Object.keys(DELICATES))
  })

  it('delicateLevel / isDelicate 一致', () => {
    for (const key of Object.keys(DELICATES)) expect(delicateLevel(key)).toBe(delicateOf(key)!.level)
    const hit = Object.keys(DELICATES).find((k) => delicateLevel(k) >= 6)!
    expect(isDelicate(hit)).toBe(true)
    expect(isDelicate('nope')).toBe(false)
  })

  it('delicateLine 含文字', () => {
    const key = Object.keys(DELICATES)[0]
    expect(delicateLine(key)).toContain(delicateOf(key)!.text)
  })
})
