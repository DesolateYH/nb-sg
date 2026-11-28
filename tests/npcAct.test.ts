import { describe, it, expect } from 'vitest'
import { ACTS, actOf, actLine, actLevel, isAct, actIds } from '../shared/social/npcAct'

describe('NPC 实干', () => {
  it('每人都有实干记录', () => {
    for (const key of Object.keys(ACTS)) {
      const v = actOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('actOf 返回副本，未知给 null', () => {
    const key = Object.keys(ACTS)[0]
    const v = actOf(key)!
    v.text = '污染'
    expect(actOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(actOf(bad)).toBeNull()
      expect(actLine(bad)).toBe('')
      expect(actLevel(bad)).toBe(0)
      expect(isAct(bad)).toBe(false)
    }
  })

  it('actIds 与表键一致', () => {
    expect(actIds()).toEqual(Object.keys(ACTS))
  })

  it('actLevel / isAct 一致', () => {
    for (const key of Object.keys(ACTS)) expect(actLevel(key)).toBe(actOf(key)!.level)
    const hit = Object.keys(ACTS).find((k) => actLevel(k) >= 7)!
    expect(isAct(hit)).toBe(true)
    expect(isAct('nope')).toBe(false)
  })

  it('actLine 含文字', () => {
    const key = Object.keys(ACTS)[0]
    expect(actLine(key)).toContain(actOf(key)!.text)
  })
})
