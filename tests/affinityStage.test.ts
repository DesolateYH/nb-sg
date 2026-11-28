import { describe, it, expect } from 'vitest'
import {
  STAGES, stageOf, stageLine, nextStage, stageBonus, stageIndex,
} from '../shared/relation/affinityStage'

describe('好感阶段', () => {
  it('五个阶段门槛递增', () => {
    expect(STAGES.length).toBe(5)
    for (let i = 1; i < STAGES.length; i++) {
      expect(STAGES[i].minTalks).toBeGreaterThan(STAGES[i - 1].minTalks)
    }
  })

  it('stageOf 按交谈次数落档，坏值退首档', () => {
    expect(stageOf(0)).toBe(STAGES[0].id)
    expect(stageOf(1000)).toBe(STAGES[STAGES.length - 1].id)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(stageOf(bad)).toBe(STAGES[0].id)
    }
  })

  it('stageIndex 与 stageOf 一致', () => {
    for (const t of [0, 3, 8, 20, 50]) {
      expect(STAGES[stageIndex(t)].id).toBe(stageOf(t))
    }
  })

  it('nextStage 给出下一阶段，到顶给 null', () => {
    expect(nextStage(0)).not.toBeNull()
    expect(nextStage(100000)).toBeNull()
    expect(nextStage(0)!.minTalks).toBe(STAGES[1].minTalks)
  })

  it('stageBonus 是整数且随阶段递增', () => {
    for (let i = 0; i < STAGES.length; i++) {
      expect(Number.isInteger(stageBonus(STAGES[i].minTalks))).toBe(true)
      if (i > 0) expect(stageBonus(STAGES[i].minTalks)).toBeGreaterThan(stageBonus(STAGES[i - 1].minTalks))
    }
    expect(stageBonus(NaN)).toBe(stageBonus(0))
  })

  it('stageLine 含阶段标签', () => {
    expect(stageLine(0)).toContain(STAGES[0].label)
  })
})
