import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  SWORN_PAIRS, canSworn, swornName, swornBonus, swornLine, swornReady,
} from '../shared/jianghu/swornBrother'

describe('结义', () => {
  it('结义候选对来自 NPC 档案，无自结对', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    expect(SWORN_PAIRS.length).toBeGreaterThan(0)
    for (const pair of SWORN_PAIRS) {
      expect(pair.length).toBe(2)
      expect(pair[0]).not.toBe(pair[1])
      expect(ids).toContain(pair[0])
      expect(ids).toContain(pair[1])
    }
  })

  it('canSworn 需两人都达到好感与等级门槛', () => {
    const pair = SWORN_PAIRS[0]
    expect(canSworn(pair[0], pair[1], 10, 10, 10, 10)).toBe(true)
    expect(canSworn(pair[0], pair[1], 10, 10, 10, 0)).toBe(false)
    expect(canSworn(pair[0], pair[1], 1, 10, 10, 10)).toBe(false)
  })

  it('未知 / 同人 / 非候选对不可结义，坏输入不可', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(canSworn(bad, SWORN_PAIRS[0][1], 100, 100, 100, 100)).toBe(false)
      expect(swornName(bad, SWORN_PAIRS[0][1])).toBe('')
      expect(swornBonus(bad, SWORN_PAIRS[0][1])).toBe(0)
    }
    expect(canSworn('huolang', 'huolang', 100, 100, 100, 100)).toBe(false)
    for (const bad of [NaN, -1, 1.5, Infinity] as any[]) {
      expect(canSworn(SWORN_PAIRS[0][0], SWORN_PAIRS[0][1], bad, bad, bad, bad)).toBe(false)
    }
  })

  it('swornName 两序同值，非候选对给空串', () => {
    const [a, b] = SWORN_PAIRS[0]
    expect(swornName(a, b)).toBe(swornName(b, a))
    expect(swornName('huolang', 'nope')).toBe('')
  })

  it('swornBonus 是正整数加成', () => {
    for (const [a, b] of SWORN_PAIRS) {
      expect(Number.isInteger(swornBonus(a, b))).toBe(true)
      expect(swornBonus(a, b)).toBeGreaterThan(0)
    }
  })

  it('swornReady 与 canSworn 同口径', () => {
    const [a, b] = SWORN_PAIRS[0]
    expect(swornReady(a, b, 10, 10, 10, 10)).toBe(canSworn(a, b, 10, 10, 10, 10))
    expect(swornReady(a, b, 0, 0, 0, 0)).toBe(false)
  })

  it('swornLine 含两人名字', () => {
    const [a, b] = SWORN_PAIRS[0]
    const line = swornLine(a, b)
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === a)!.name)
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === b)!.name)
  })
})
