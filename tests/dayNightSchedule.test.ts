import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PHASES, phaseOf, activityOf, dayNightLine, isActiveAt, phaseLength,
} from '../shared/behavior/dayNightSchedule'

describe('NPC 昼夜作息', () => {
  it('四个时相覆盖一整天，长度递增', () => {
    expect(PHASES.length).toBe(4)
    for (const p of PHASES) expect(p.label.length).toBeGreaterThan(0)
    for (let i = 1; i < PHASES.length; i++) {
      expect(PHASES[i].start).toBeGreaterThan(PHASES[i - 1].start)
    }
  })

  it('phaseOf 按 tick 落相，周期边界正确', () => {
    const day = PHASES.reduce((s, p) => s + p.ticks, 0)
    for (const n of NPC_PROFILES) {
      expect(phaseOf(n.id, 0)).toBe(PHASES[0].id)
      expect(phaseOf(n.id, day)).toBe(phaseOf(n.id, 0))
    }
  })

  it('坏 tick / 未知 NPC 退到首相或空', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(phaseOf('huolang', bad)).toBe(PHASES[0].id)
    }
    expect(phaseOf('nope', 0)).toBe('')
    expect(activityOf('nope', 0)).toBe('')
    expect(dayNightLine('nope', 0)).toBe('')
    expect(isActiveAt('nope', 0)).toBe(false)
    expect(phaseLength('nope')).toBe(0)
  })

  it('activityOf 给出该时相的活动文字', () => {
    for (const n of NPC_PROFILES) {
      for (const p of PHASES) {
        expect(activityOf(n.id, p.start).length).toBeGreaterThan(0)
      }
    }
  })

  it('phaseLength 是一天 tick 数', () => {
    const expectDay = PHASES.reduce((s, p) => s + p.ticks, 0)
    for (const n of NPC_PROFILES) expect(phaseLength(n.id)).toBe(expectDay)
  })

  it('isActiveAt 只认白天两相', () => {
    expect(isActiveAt('huolang', PHASES[0].start)).toBe(true)
    expect(isActiveAt('huolang', PHASES[3].start)).toBe(false)
  })
})
