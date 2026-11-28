import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  STATION_MAP, stationOf, npcsAt, stationLine, stationCount, stationIds,
} from '../shared/worldnpc/npcAtWaystation'

const ids = NPC_PROFILES.map((p) => p.id)
const stationIdsOf = WAYSTATIONS.map((w) => w.id)

describe('NPC 驿站驻点', () => {
  it('驻点表只含真实 NPC 与驿站 id', () => {
    for (const p of NPC_PROFILES) {
      const list = STATION_MAP[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const s of list) expect(stationIdsOf).toContain(s)
    }
  })

  it('stationOf 按 tick 轮转驻点，坏 tick 退首站', () => {
    for (const p of NPC_PROFILES) {
      expect(stationIdsOf).toContain(stationOf(p.id, 0))
      expect(stationOf(p.id, NaN)).toBe(stationOf(p.id, 0))
      expect(stationOf(p.id, -1)).toBe(stationOf(p.id, 0))
      expect(stationOf(p.id, 1.5)).toBe(stationOf(p.id, 0))
    }
  })

  it('npcsAt 列出某站的 NPC，未知给空', () => {
    const s = STATION_MAP[ids[0]][0]
    expect(npcsAt(s, 0)).toContain(ids[0])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(npcsAt(bad, 0)).toEqual([])
      expect(stationOf(bad, 0)).toBe('')
      expect(stationLine(bad, 0)).toBe('')
      expect(stationCount(bad)).toBe(0)
    }
  })

  it('stationIds 列该 NPC 的全部驻点', () => {
    for (const p of NPC_PROFILES) {
      expect(stationIds(p.id)).toEqual(STATION_MAP[p.id])
    }
    expect(stationIds('nope')).toEqual([])
  })

  it('stationCount 与驻点数一致，stationLine 含站名', () => {
    for (const p of NPC_PROFILES) {
      expect(stationCount(p.id)).toBe(STATION_MAP[p.id].length)
      expect(stationLine(p.id, 0)).toContain(stationOf(p.id, 0))
    }
  })
})
