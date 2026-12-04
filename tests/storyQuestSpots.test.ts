import { describe, it, expect } from 'vitest'
import { storyObjectiveSpots } from '../shared/storyQuestSpots'
import { STORY_QUESTS } from '../shared/storyQuest'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { ITEMS } from '../shared/items'
import { gatherSpots, mobSpawnSpots } from '../shared/domain/targetSpots'

const questOfType = (type: string) => STORY_QUESTS.find((q) => q.objective.type === type)!

describe('storyQuestSpots.storyObjectiveSpots', () => {
  it('unknown, non-string or prototype-chain quest ids give null', () => {
    expect(storyObjectiveSpots('no-such-quest')).toBeNull()
    expect(storyObjectiveSpots(42)).toBeNull()
    expect(storyObjectiveSpots(undefined)).toBeNull()
    expect(storyObjectiveSpots('toString')).toBeNull()
    expect(storyObjectiveSpots('constructor')).toBeNull()
  })

  it('talk and explore objectives have no spot kind and give null', () => {
    expect(storyObjectiveSpots(questOfType('talk').id)).toBeNull()
    expect(storyObjectiveSpots(questOfType('explore').id)).toBeNull()
  })

  it('a kill objective maps to that mob type spawn points', () => {
    const q = questOfType('kill')
    const got = storyObjectiveSpots(q.id)!
    expect(got.kind).toBe('spawn')
    expect(got.targetName).toBe(MOBS[q.objective.target as keyof typeof MOBS].name)
    expect(got.spots).toEqual(mobSpawnSpots(q.objective.target as keyof typeof MOBS))
    const n = MOB_SPAWNS.filter((s) => s.type === q.objective.target).length
    expect(got.spots).toHaveLength(n)
    expect(n).toBeGreaterThan(0)
  })

  it('a collect objective maps to the gather nodes of that item', () => {
    const q = questOfType('collect')
    const got = storyObjectiveSpots(q.id)!
    expect(got.kind).toBe('node')
    expect(got.targetName).toBe(ITEMS[q.objective.target as keyof typeof ITEMS].name)
    expect(got.spots).toEqual(gatherSpots(q.objective.target as keyof typeof ITEMS))
    const n = GATHER_NODES.filter((g) => g.item === q.objective.target).length
    expect(got.spots).toHaveLength(n)
    expect(n).toBeGreaterThan(0)
  })

  it('every kill or collect story objective resolves to at least one spot', () => {
    for (const q of STORY_QUESTS) {
      if (q.objective.type !== 'kill' && q.objective.type !== 'collect') continue
      const got = storyObjectiveSpots(q.id)
      expect(got, q.id).not.toBeNull()
      expect(got!.spots.length, q.id).toBeGreaterThan(0)
    }
  })

  it('returned spots are fresh objects, so callers cannot write back into the static tables', () => {
    const q = questOfType('kill')
    const a = storyObjectiveSpots(q.id)!
    a.spots[0].x = -1
    const b = storyObjectiveSpots(q.id)!
    expect(b.spots[0].x).not.toBe(-1)
  })
})
