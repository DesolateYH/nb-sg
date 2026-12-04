import { describe, it, expect } from 'vitest'
import { storyObjectiveWaypoint } from '../shared/storyQuestWaypoint'
import { STORY_QUESTS } from '../shared/storyQuest'
import { NPCS, NPC_RANGE } from '../shared/npc'
import { WAYSTATIONS, WAYSTATION_RANGE } from '../shared/waystation'

const questOfType = (type: string) => STORY_QUESTS.find((q) => q.objective.type === type)!

describe('storyQuestWaypoint.storyObjectiveWaypoint', () => {
  it('unknown, non-string or prototype-chain quest ids give null', () => {
    expect(storyObjectiveWaypoint('no-such-quest')).toBeNull()
    expect(storyObjectiveWaypoint(7)).toBeNull()
    expect(storyObjectiveWaypoint(undefined)).toBeNull()
    expect(storyObjectiveWaypoint('toString')).toBeNull()
  })

  it('kill and collect objectives are left to storyObjectiveSpots and give null here', () => {
    expect(storyObjectiveWaypoint(questOfType('kill').id)).toBeNull()
    expect(storyObjectiveWaypoint(questOfType('collect').id)).toBeNull()
  })

  it('a talk objective points at the NPC position with the NPC talk range', () => {
    const q = questOfType('talk')
    const npc = NPCS.find((n) => n.id === q.objective.target)!
    const got = storyObjectiveWaypoint(q.id)!
    expect(got).toEqual({ name: npc.name, x: npc.x, y: npc.y, radius: NPC_RANGE })
  })

  it('an explore objective points at the waystation with the waystation range', () => {
    const q = questOfType('explore')
    const w = WAYSTATIONS.find((v) => v.id === q.objective.target)!
    const got = storyObjectiveWaypoint(q.id)!
    expect(got).toEqual({ name: w.name, x: w.x, y: w.y, radius: WAYSTATION_RANGE })
  })

  it('every talk or explore story objective resolves to a waypoint', () => {
    for (const q of STORY_QUESTS) {
      if (q.objective.type !== 'talk' && q.objective.type !== 'explore') continue
      expect(storyObjectiveWaypoint(q.id), q.id).not.toBeNull()
    }
  })

  it('returns a fresh object each call', () => {
    const q = questOfType('talk')
    const a = storyObjectiveWaypoint(q.id)!
    a.x = -1
    expect(storyObjectiveWaypoint(q.id)!.x).not.toBe(-1)
  })
})
