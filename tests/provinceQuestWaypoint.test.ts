import { describe, it, expect } from 'vitest'
import { provinceObjectiveWaypoint } from '../shared/world/provinceQuestWaypoint'
import { PROVINCE_QUESTS } from '../shared/world/provinceQuests'
import { GATE_RADIUS, gateLabel, segmentById } from '../shared/world/borderSegments'

const questOfKind = (kind: string) => PROVINCE_QUESTS.find((q) => q.objective.kind === kind)!

describe('provinceQuestWaypoint.provinceObjectiveWaypoint', () => {
  it('unknown, non-string or prototype-chain quest ids give null', () => {
    expect(provinceObjectiveWaypoint('no-such-quest')).toBeNull()
    expect(provinceObjectiveWaypoint(null)).toBeNull()
    expect(provinceObjectiveWaypoint('toString')).toBeNull()
  })

  it('hunt, gather and reach objectives give null here (spots or no point)', () => {
    expect(provinceObjectiveWaypoint(questOfKind('hunt').id)).toBeNull()
    expect(provinceObjectiveWaypoint(questOfKind('gather').id)).toBeNull()
    expect(provinceObjectiveWaypoint(questOfKind('reach').id)).toBeNull()
  })

  it('a gate objective points at the border gate anchor with the gate radius', () => {
    const q = questOfKind('gate')
    const seg = segmentById(q.objective.target)!
    expect(seg).not.toBeNull()
    expect(provinceObjectiveWaypoint(q.id)).toEqual({
      name: gateLabel(seg),
      x: seg.gate.x,
      y: seg.gate.y,
      radius: GATE_RADIUS,
    })
  })

  it('every gate objective resolves to a real border segment', () => {
    for (const q of PROVINCE_QUESTS) {
      if (q.objective.kind !== 'gate') continue
      expect(provinceObjectiveWaypoint(q.id), q.id).not.toBeNull()
    }
  })

  it('returns a fresh object each call', () => {
    const q = questOfKind('gate')
    const a = provinceObjectiveWaypoint(q.id)!
    a.x = -1
    expect(provinceObjectiveWaypoint(q.id)!.x).not.toBe(-1)
  })
})
