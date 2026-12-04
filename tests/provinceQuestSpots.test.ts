import { describe, it, expect } from 'vitest'
import { provinceObjectiveSpots } from '../shared/world/provinceQuestSpots'
import { PROVINCE_QUESTS } from '../shared/world/provinceQuests'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { ITEMS } from '../shared/items'
import { gatherSpots, mobSpawnSpots } from '../shared/domain/targetSpots'

const questOfKind = (kind: string) => PROVINCE_QUESTS.find((q) => q.objective.kind === kind)!

describe('provinceQuestSpots.provinceObjectiveSpots', () => {
  it('unknown, non-string or prototype-chain quest ids give null', () => {
    expect(provinceObjectiveSpots('no-such-quest')).toBeNull()
    expect(provinceObjectiveSpots(3)).toBeNull()
    expect(provinceObjectiveSpots(undefined)).toBeNull()
    expect(provinceObjectiveSpots('toString')).toBeNull()
  })

  it('reach and gate objectives have no spot kind and give null', () => {
    expect(provinceObjectiveSpots(questOfKind('reach').id)).toBeNull()
    expect(provinceObjectiveSpots(questOfKind('gate').id)).toBeNull()
  })

  it('a hunt objective maps to that mob type spawn points', () => {
    const q = questOfKind('hunt')
    const got = provinceObjectiveSpots(q.id)!
    expect(got.kind).toBe('spawn')
    expect(got.targetName).toBe(MOBS[q.objective.target as keyof typeof MOBS].name)
    expect(got.spots).toEqual(mobSpawnSpots(q.objective.target as keyof typeof MOBS))
  })

  it('a gather objective maps to the gather nodes of that item', () => {
    const q = questOfKind('gather')
    const got = provinceObjectiveSpots(q.id)!
    expect(got.kind).toBe('node')
    expect(got.targetName).toBe(ITEMS[q.objective.target as keyof typeof ITEMS].name)
    expect(got.spots).toEqual(gatherSpots(q.objective.target as keyof typeof ITEMS))
  })

  it('an item with no gather node points at the spawns of the mobs that drop it', () => {
    const got = provinceObjectiveSpots('pq-huoshan-2')!
    expect(got.kind).toBe('spawn')
    const droppers = Object.values(MOBS).filter((m) => m.drops.some((d) => d.itemId === 'dongwupi'))
    expect(droppers.length).toBeGreaterThan(0)
    expect(got.targetName).toBe(droppers.map((m) => m.name).join('、'))
    const n = MOB_SPAWNS.filter((s) => droppers.some((m) => m.type === s.type)).length
    expect(n).toBeGreaterThan(0)
    expect(got.spots).toHaveLength(n)
  })

  it('every hunt or gather province objective either has spots or gives null', () => {
    for (const q of PROVINCE_QUESTS) {
      if (q.objective.kind !== 'hunt' && q.objective.kind !== 'gather') continue
      const got = provinceObjectiveSpots(q.id)
      if (got === null) continue
      expect(got.spots.length, q.id).toBeGreaterThan(0)
    }
  })

  it('at least one hunt and one gather province objective resolve to spots', () => {
    expect(provinceObjectiveSpots(questOfKind('hunt').id)).not.toBeNull()
    expect(provinceObjectiveSpots(questOfKind('gather').id)).not.toBeNull()
  })
})
