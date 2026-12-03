import { describe, expect, it } from 'vitest'
import { regionExploreReward, REGION_EXPLORE_REWARD } from '../shared/world/regionExploreReward'
import { regionExploreTally } from '../shared/world/regionExploreTally'
import { REGIONS } from '../shared/world/regions'
import { LANDMARKS } from '../shared/world/landmarks'
import { WAYSTATIONS } from '../shared/waystation'
import { ITEMS } from '../shared/items'

const allStations = WAYSTATIONS.map((w) => w.id)
const allMarks = LANDMARKS.map((l) => l.id)

describe('regionExploreReward', () => {
  it('每带一行、顺序与 REGIONS 一致，奖励物品都是真实物品', () => {
    const rows = regionExploreReward([], [])
    expect(rows.map((r) => r.id)).toEqual(REGIONS.map((r) => r.id))
    for (const r of REGION_EXPLORE_REWARD) {
      expect(ITEMS[r.item]).toBeDefined()
      expect(r.count).toBeGreaterThan(0)
    }
  })

  it('什么都没做时全部未达成', () => {
    expect(regionExploreReward([], []).every((r) => !r.earned)).toBe(true)
  })

  it('达成条件：该带驿站全部踏勘且地标全部认过（与 regionExploreTally 口径一致）', () => {
    const tally = regionExploreTally(allStations, allMarks)
    const rows = regionExploreReward(allStations, allMarks)
    for (const t of tally) {
      const r = rows.find((x) => x.id === t.id)!
      const stationsOk = t.stations.total === 0 || t.stations.visited === t.stations.total
      const marksOk = t.landmarks.total === 0 || t.landmarks.seen === t.landmarks.total
      expect(r.earned).toBe(stationsOk && marksOk)
    }
    expect(rows.every((r) => r.earned)).toBe(true)
  })

  it('差一座驿站时不达成，text 写明还差几项', () => {
    const rows = regionExploreReward(allStations.slice(1), allMarks)
    const notDone = rows.filter((r) => !r.earned)
    expect(notDone.length).toBeGreaterThan(0)
    for (const r of notDone) {
      expect(r.text).toMatch(/^还差/)
      expect(r.text).not.toMatch(/NaN|undefined/)
    }
    for (const r of rows.filter((x) => x.earned)) {
      expect(r.text).toMatch(/^已达成：获得 /)
    }
  })

  it('脏输入不抛错；非数组按空', () => {
    const dirty = [null, 3, 'constructor', '__proto__'] as unknown as string[]
    expect(regionExploreReward(dirty, dirty).every((r) => !r.earned)).toBe(true)
    expect(regionExploreReward('abc' as unknown as string[], null as unknown as string[]).every((r) => !r.earned)).toBe(true)
  })
})
