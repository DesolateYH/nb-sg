import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PLANS, planOf, departureTick, arrivalTick, planLine, planTargets,
} from '../shared/worldnpc/npcTravelPlan'

describe('NPC 出行计划', () => {
  it('计划起终点都是真实驿站，行程为正', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      const plan = planOf(p.id)!
      expect(ids).toContain(plan.from)
      expect(ids).toContain(plan.to)
      expect(plan.travelTicks).toBeGreaterThan(0)
    }
  })

  it('planOf 返回副本，未知给 null', () => {
    const got = planOf('huolang')!
    expect(got).toEqual(PLANS.huolang)
    got.travelTicks = -1
    expect(planOf('huolang')!.travelTicks).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(planOf(bad)).toBeNull()
      expect(departureTick(bad)).toBe(0)
      expect(arrivalTick(bad)).toBe(0)
      expect(planLine(bad)).toBe('')
    }
  })

  it('arrivalTick = 出发 + 行程，坏出发按 0', () => {
    const p = PLANS.huolang
    expect(arrivalTick('huolang', 100)).toBe(100 + p.travelTicks)
    expect(arrivalTick('huolang', NaN)).toBe(departureTick('huolang') + p.travelTicks)
    expect(arrivalTick('huolang', -1)).toBe(departureTick('huolang') + p.travelTicks)
  })

  it('planTargets 列全部终点', () => {
    expect(planTargets()).toContain(PLANS.huolang.to)
    expect(planTargets().length).toBe(NPC_PROFILES.length)
  })

  it('planLine 含起点与终点', () => {
    const line = planLine('huolang')
    expect(line).toContain(PLANS.huolang.from)
    expect(line).toContain(PLANS.huolang.to)
  })
})
