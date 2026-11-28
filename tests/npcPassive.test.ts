import { describe, it, expect } from 'vitest'
import { PASSIVES, passiveOf, passiveLine, passiveLevel, isPassive, passiveIds } from '../shared/social/npcPassive'

describe('NPC 消极', () => {
  it('每人都有消极记录', () => {
    for (const key of Object.keys(PASSIVES)) {
      const v = passiveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('passiveOf 返回副本，未知给 null', () => {
    const key = Object.keys(PASSIVES)[0]
    const v = passiveOf(key)!
    v.text = '污染'
    expect(passiveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(passiveOf(bad)).toBeNull()
      expect(passiveLine(bad)).toBe('')
      expect(passiveLevel(bad)).toBe(0)
      expect(isPassive(bad)).toBe(false)
    }
  })

  it('passiveIds 与表键一致', () => {
    expect(passiveIds()).toEqual(Object.keys(PASSIVES))
  })

  it('passiveLevel / isPassive 一致', () => {
    for (const key of Object.keys(PASSIVES)) expect(passiveLevel(key)).toBe(passiveOf(key)!.level)
    const hit = Object.keys(PASSIVES).find((k) => passiveLevel(k) >= 6)!
    expect(isPassive(hit)).toBe(true)
    expect(isPassive('nope')).toBe(false)
  })

  it('passiveLine 含文字', () => {
    const key = Object.keys(PASSIVES)[0]
    expect(passiveLine(key)).toContain(passiveOf(key)!.text)
  })
})
