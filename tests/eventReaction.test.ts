import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  EVENTS, reactionOf, reactionLine, reactionMood, knowsEvent, reactionIds,
} from '../shared/behavior/eventReaction'

describe('NPC 事件反应', () => {
  it('事件名录非空，每人每事件都有反应', () => {
    expect(EVENTS.length).toBeGreaterThan(0)
    for (const p of NPC_PROFILES) {
      for (const e of EVENTS) {
        expect(reactionOf(p.id, e).length).toBeGreaterThan(0)
      }
    }
  })

  it('reactionOf 两参守门，未知给空串', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reactionOf(bad, EVENTS[0])).toBe('')
      expect(reactionOf('huolang', bad)).toBe('')
      expect(reactionLine(bad, EVENTS[0])).toBe('')
      expect(knowsEvent(bad, EVENTS[0])).toBe(false)
      expect(reactionMood(bad, EVENTS[0])).toBe(0)
    }
  })

  it('reactionMood 是 -1/0/+1 的整数态度', () => {
    for (const p of NPC_PROFILES) {
      for (const e of EVENTS) {
        expect([-1, 0, 1]).toContain(reactionMood(p.id, e))
      }
    }
  })

  it('knowsEvent 只认真实事件', () => {
    expect(knowsEvent('huolang', EVENTS[0])).toBe(true)
    expect(knowsEvent('huolang', 'nope')).toBe(false)
    expect(knowsEvent('nope', EVENTS[0])).toBe(false)
  })

  it('reactionIds 列出 NPC 知道的全部事件', () => {
    for (const p of NPC_PROFILES) {
      expect(reactionIds(p.id)).toContain(EVENTS[0])
    }
    expect(reactionIds('nope')).toEqual([])
  })

  it('reactionLine 含 NPC 名与事件', () => {
    const line = reactionLine('huolang', EVENTS[0])
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === 'huolang')!.name)
    expect(line).toContain(reactionOf('huolang', EVENTS[0]))
  })
})
