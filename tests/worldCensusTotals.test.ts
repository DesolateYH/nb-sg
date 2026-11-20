import { describe, it, expect } from 'vitest'
import { censusTotals } from '../shared/world/census'
import { MOB_COUNT } from '../shared/constants'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'
import { LANDMARKS } from '../shared/world/landmarks'

describe('censusTotals 图志一致性自检', () => {
  const t = censusTotals()

  it('与常量与静态表逐项一致', () => {
    expect(t.mobs).toBe(MOB_COUNT)
    expect(t.mobs).toBe(MOB_SPAWNS.length)
    expect(t.gather).toBe(GATHER_NODES.length)
    expect(t.waystations).toBe(WAYSTATIONS.length)
    expect(t.landmarks).toBe(LANDMARKS.length)
  })

  it('ok 为真，mismatch 为空（内容自洽）', () => {
    expect(t.ok).toBe(true)
    expect(t.mismatch).toEqual([])
  })

  it('含每带合计，合计等于总数', () => {
    expect(t.bandSum.mobs).toBe(t.mobs)
    expect(t.bandSum.gather).toBe(t.gather)
    expect(t.bandSum.waystations).toBe(t.waystations)
    expect(t.bandSum.landmarks).toBe(t.landmarks)
  })

  it('确定性', () => {
    expect(censusTotals()).toEqual(t)
  })
})
