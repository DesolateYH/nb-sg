import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import {
  WORLD_EVENT_IDS, WORLD_EVENT_SPELL_S, worldEventAt, worldEventName,
} from '../shared/worldEvent'

const PERIOD = TICK_RATE * WORLD_EVENT_SPELL_S

describe('世界事件时刻表', () => {
  it('任何 tick 都给出一场合法事件，id 在名录里', () => {
    for (let k = 0; k < 30; k++) {
      const e = worldEventAt(k * PERIOD)
      expect(WORLD_EVENT_IDS).toContain(e.id)
    }
  })

  it('逐场轮换出不止一种事件 —— 世界不是永远一个样', () => {
    const seen = new Set<string>()
    for (let k = 0; k < 30; k++) seen.add(worldEventAt(k * PERIOD).id)
    expect(seen.size).toBeGreaterThan(1)
  })

  it('同一场内是哪场恒定 —— 从 tick 现算，两端同值', () => {
    const base = 7 * PERIOD
    for (let d = 0; d < PERIOD; d += 53) {
      expect(worldEventAt(base + d).id).toBe(worldEventAt(base).id)
    }
  })

  it('事件带一句中文名，非空', () => {
    for (const id of WORLD_EVENT_IDS) {
      expect(worldEventName(id).length).toBeGreaterThan(0)
    }
  })

  it('非有限/负 tick 也给出合法事件，不抛', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1, -999999]) {
      expect(WORLD_EVENT_IDS).toContain(worldEventAt(bad).id)
    }
  })

  it('事件名查表守门：未知/原型链键/非字符串退回「无事」名', () => {
    const calm = worldEventName(WORLD_EVENT_IDS.find((id) => worldEventName(id).includes('太平')) ?? WORLD_EVENT_IDS[0])
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(worldEventName(bad)).toBe(calm)
    }
  })
})
