import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SWORN_PAIRS } from '../shared/jianghu/swornBrother'
import {
  OATHS, oathOf, oathLine, oathCount, isOath, oathPairs,
} from '../shared/npc/npcOath'

describe('结义誓词', () => {
  it('每对结义候选都有誓词', () => {
    for (const [a, b] of SWORN_PAIRS) {
      expect(oathOf(a, b).length).toBeGreaterThan(0)
    }
  })

  it('oathOf 两序同值，未知给空串', () => {
    const [a, b] = SWORN_PAIRS[0]
    expect(oathOf(a, b)).toBe(oathOf(b, a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(oathOf(bad, a)).toBe('')
      expect(oathLine(bad, a)).toBe('')
      expect(oathCount(bad)).toBe(0)
      expect(isOath(bad, oathOf(a, b))).toBe(false)
    }
    expect(oathOf(a, a)).toBe('')
  })

  it('oathPairs 列全部有誓词的对', () => {
    expect(oathPairs()).toEqual(SWORN_PAIRS.map((p) => [...p]))
  })

  it('oathCount 与候选对数一致', () => {
    expect(oathCount(SWORN_PAIRS[0][0])).toBeGreaterThan(0)
    expect(Object.keys(OATHS).length).toBe(SWORN_PAIRS.length)
  })

  it('isOath 只认真实誓词', () => {
    const [a, b] = SWORN_PAIRS[0]
    expect(isOath(a, oathOf(a, b))).toBe(true)
    expect(isOath(a, 'nope')).toBe(false)
    expect(isOath(a, 42)).toBe(false)
  })

  it('oathLine 含誓词', () => {
    const [a, b] = SWORN_PAIRS[0]
    expect(oathLine(a, b)).toContain(oathOf(a, b))
    expect(NPC_PROFILES.length).toBeGreaterThan(0)
  })
})
