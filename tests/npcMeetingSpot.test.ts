import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  MEETING_SPOTS, meetingOf, meetingLine, meetingCount, isMeetingSpot, meetingTargets,
} from '../shared/worldnpc/npcMeetingSpot'

describe('NPC 会面地点', () => {
  it('每人的会面地点来自驿站 id 或固定摊位', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      const list = MEETING_SPOTS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const s of list) expect(typeof s === 'string' && s.length > 0).toBe(true)
      expect(ids).toContain(meetingOf(p.id, 0))
    }
  })

  it('meetingOf 按 tick 轮换，坏 tick 退首个', () => {
    for (const p of NPC_PROFILES) {
      expect(meetingOf(p.id, NaN)).toBe(meetingOf(p.id, 0))
      expect(meetingOf(p.id, -1)).toBe(meetingOf(p.id, 0))
      expect(meetingOf(p.id, 1.5)).toBe(meetingOf(p.id, 0))
    }
    expect(meetingOf('nope', 0)).toBe('')
    expect(meetingOf('toString', 0)).toBe('')
  })

  it('meetingTargets 列全部会面地点（副本）', () => {
    const list = meetingTargets()
    expect(list.length).toBeGreaterThan(0)
    list.push('污染')
    expect(meetingTargets()).not.toContain('污染')
  })

  it('isMeetingSpot 只认真实地点', () => {
    expect(isMeetingSpot(meetingOf('huolang', 0))).toBe(true)
    expect(isMeetingSpot('nope')).toBe(false)
    expect(isMeetingSpot(42)).toBe(false)
  })

  it('meetingCount / meetingLine 守门', () => {
    for (const p of NPC_PROFILES) {
      expect(meetingCount(p.id)).toBe(MEETING_SPOTS[p.id].length)
      expect(meetingLine(p.id, 0)).toContain(meetingOf(p.id, 0))
    }
    expect(meetingCount('nope')).toBe(0)
    expect(meetingLine('nope', 0)).toBe('')
  })
})
