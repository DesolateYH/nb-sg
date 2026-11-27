import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  BUSY_LEVELS, busyOf, busyText, canInteract, busyLabel, busyScore,
} from '../shared/behavior/busyState'

describe('NPC 忙碌状态', () => {
  it('忙碌档覆盖空闲到大忙', () => {
    expect(BUSY_LEVELS.length).toBeGreaterThanOrEqual(3)
    for (const b of BUSY_LEVELS) expect(b.label.length).toBeGreaterThan(0)
  })

  it('busyOf 按 tick 给档 id', () => {
    for (const p of NPC_PROFILES) {
      expect(BUSY_LEVELS.some((b) => b.id === busyOf(p.id, 0))).toBe(true)
    }
  })

  it('忙到一定程度就不能搭话', () => {
    for (const p of NPC_PROFILES) {
      for (let t = 0; t < 12000; t += 500) {
        expect(canInteract(p.id, t)).toBe(busyOf(p.id, t) !== 'swamped')
      }
    }
  })

  it('坏 tick / 未知 NPC 退化', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(busyOf('huolang', bad)).toBe(busyOf('huolang', 0))
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(busyOf(bad, 0)).toBe('')
      expect(busyText(bad, 0)).toBe('')
      expect(canInteract(bad, 0)).toBe(false)
      expect(busyLabel(bad, 0)).toBe('')
      expect(busyScore(bad, 0)).toBe(0)
    }
  })

  it('busyScore 是整数，越大越忙', () => {
    for (const p of NPC_PROFILES) {
      expect(Number.isInteger(busyScore(p.id, 0))).toBe(true)
      expect(busyScore(p.id, 0)).toBeGreaterThanOrEqual(0)
    }
  })

  it('busyText / busyLabel 非空', () => {
    for (const p of NPC_PROFILES) {
      expect(busyText(p.id, 0).length).toBeGreaterThan(0)
      expect(busyLabel(p.id, 0).length).toBeGreaterThan(0)
    }
  })
})
