import { describe, it, expect } from 'vitest'
import { HOSPITABLES, hospitableOf, hospitableLine, hospitableLevel, isHospitable, hospitableIds } from '../shared/social/npcHospitable'

describe('NPC 好客', () => {
  it('每人都有好客记录', () => {
    for (const key of Object.keys(HOSPITABLES)) {
      const v = hospitableOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('hospitableOf 返回副本，未知给 null', () => {
    const key = Object.keys(HOSPITABLES)[0]
    const v = hospitableOf(key)!
    v.text = '污染'
    expect(hospitableOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hospitableOf(bad)).toBeNull()
      expect(hospitableLine(bad)).toBe('')
      expect(hospitableLevel(bad)).toBe(0)
      expect(isHospitable(bad)).toBe(false)
    }
  })

  it('hospitableIds 与表键一致', () => {
    expect(hospitableIds()).toEqual(Object.keys(HOSPITABLES))
  })

  it('hospitableLevel / isHospitable 一致', () => {
    for (const key of Object.keys(HOSPITABLES)) expect(hospitableLevel(key)).toBe(hospitableOf(key)!.level)
    const hit = Object.keys(HOSPITABLES).find((k) => hospitableLevel(k) >= 7)!
    expect(isHospitable(hit)).toBe(true)
    expect(isHospitable('nope')).toBe(false)
  })

  it('hospitableLine 含文字', () => {
    const key = Object.keys(HOSPITABLES)[0]
    expect(hospitableLine(key)).toContain(hospitableOf(key)!.text)
  })
})
