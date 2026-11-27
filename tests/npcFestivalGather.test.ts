import { describe, it, expect } from 'vitest'
import { FESTIVAL_IDS } from '../shared/festival'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  GATHER, gatherOf, gatherLine, gatherCount, isGathering, gatherSpots,
} from '../shared/worldnpc/npcFestivalGather'

describe('NPC 节庆聚集', () => {
  it('每人每节庆都有聚集地点', () => {
    for (const p of NPC_PROFILES) {
      for (const f of FESTIVAL_IDS) {
        expect(gatherOf(p.id, f).length).toBeGreaterThan(0)
      }
    }
  })

  it('gatherOf 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gatherOf(bad, FESTIVAL_IDS[0])).toBe('')
      expect(gatherOf('huolang', bad)).toBe('')
      expect(gatherLine(bad, FESTIVAL_IDS[0])).toBe('')
      expect(gatherCount(bad)).toBe(0)
      expect(isGathering(bad, FESTIVAL_IDS[0])).toBe(false)
    }
  })

  it('gatherSpots 列全部地点，gatherCount 与名录一致', () => {
    const spots = gatherSpots()
    expect(spots.length).toBeGreaterThan(0)
    for (const p of NPC_PROFILES) expect(gatherCount(p.id)).toBe(FESTIVAL_IDS.length)
    expect(gatherSpots()).toEqual(spots)
  })

  it('isGathering 只认真实节庆', () => {
    expect(isGathering('huolang', FESTIVAL_IDS[0])).toBe(true)
    expect(isGathering('huolang', 'nope')).toBe(false)
  })

  it('gatherLine 含地点', () => {
    expect(gatherLine('huolang', FESTIVAL_IDS[0])).toContain(gatherOf('huolang', FESTIVAL_IDS[0]))
  })
})
