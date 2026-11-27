import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  GREETINGS, timeBandOf, greetingOf, greetingLine, greetingForTalks, isNightTick,
} from '../shared/dialogue/dialogueGreeting'

describe('NPC 招呼语', () => {
  it('每名 NPC 在三个时段都有招呼语', () => {
    for (const n of NPCS) {
      for (const band of ['day', 'dusk', 'night'] as const) {
        expect(GREETINGS[n.id][band].length).toBeGreaterThan(0)
      }
    }
  })

  it('timeBandOf 把 tick 折进三个时段，周期边界正确', () => {
    for (const n of NPCS) {
      expect(['day', 'dusk', 'night']).toContain(timeBandOf(0))
    }
    expect(timeBandOf(100)).toBe(timeBandOf(100 + 3 * 86400))
  })

  it('非有限 / 负 tick 退化到白天，不抛错', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1, 1.5, 'x', null] as any[]) {
      expect(timeBandOf(bad)).toBe('day')
      expect(greetingOf('huolang', bad)).toBe(GREETINGS.huolang.day)
    }
  })

  it('greetingOf 按 NPC 与时段取句，未知 NPC 给空串', () => {
    for (const n of NPCS) {
      expect(greetingOf(n.id, 0)).toBe(GREETINGS[n.id][timeBandOf(0)])
    }
    expect(greetingOf('nope', 0)).toBe('')
    expect(greetingOf('toString', 0)).toBe('')
    expect(greetingOf(42, 0)).toBe('')
  })

  it('greetingForTalks 熟识后改口，陌生用开场', () => {
    const a = greetingForTalks('huolang', 0, 0)
    const b = greetingForTalks('huolang', 0, 10)
    expect(a).not.toBe(b)
    expect(greetingForTalks('nope', 0, 10)).toBe('')
  })

  it('greetingLine 含 NPC 名，未知给空串', () => {
    const line = greetingLine('tiejiang', 0)
    expect(line).toContain(NPCS.find((n) => n.id === 'tiejiang')!.name)
    expect(greetingLine('nope', 0)).toBe('')
  })

  it('isNightTick 只认夜晚时段', () => {
    expect(isNightTick(0)).toBe(timeBandOf(0) === 'night')
  })
})
