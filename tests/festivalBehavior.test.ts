import { describe, it, expect } from 'vitest'
import { FESTIVAL_IDS, festivalName } from '../shared/festival'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FESTIVAL_LINES, festivalBehavior, festivalMood, festivalLine, festivalGift,
} from '../shared/behavior/festivalBehavior'

describe('NPC 节庆行为', () => {
  it('三种节庆每人都有行为与台词', () => {
    for (const p of NPC_PROFILES) {
      for (const id of FESTIVAL_IDS) {
        expect(festivalBehavior(p.id, id).length).toBeGreaterThan(0)
        expect(festivalLine(p.id, id).length).toBeGreaterThan(0)
      }
    }
  })

  it('节庆名从 festivalName 现取，不另抄', () => {
    for (const id of FESTIVAL_IDS) {
      expect(festivalLine('huolang', id)).toContain(festivalName(id))
    }
  })

  it('未知 id / 未收录节庆守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(festivalBehavior(bad, FESTIVAL_IDS[0])).toBe('')
      expect(festivalBehavior('huolang', bad)).toBe('')
      expect(festivalMood(bad, FESTIVAL_IDS[0])).toBe(0)
      expect(festivalGift(bad, FESTIVAL_IDS[0])).toBe('')
      expect(festivalLine(bad, FESTIVAL_IDS[0])).toBe('')
    }
  })

  it('festivalMood 是 -1/0/+1', () => {
    for (const p of NPC_PROFILES) {
      for (const id of FESTIVAL_IDS) expect([-1, 0, 1]).toContain(festivalMood(p.id, id))
    }
  })

  it('festivalGift 给出节庆期间 NPC 的馈赠', () => {
    for (const p of NPC_PROFILES) {
      for (const id of FESTIVAL_IDS) expect(festivalGift(p.id, id).length).toBeGreaterThan(0)
    }
    expect(festivalGift('huolang', 'nope')).toBe('')
  })

  it('FESTIVAL_LINES 覆盖全部节庆', () => {
    for (const p of NPC_PROFILES) {
      for (const id of FESTIVAL_IDS) {
        expect(Object.prototype.hasOwnProperty.call(FESTIVAL_LINES[p.id], id)).toBe(true)
      }
    }
  })
})
