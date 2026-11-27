import { describe, it, expect } from 'vitest'
import { discoveryPlan, discoveryPlanText } from '../shared/companion/discoveryPlan'
import { WAYSTATIONS } from '../shared/waystation'

describe('discoveryPlan', () => {
  it('picks nearest unvisited station', () => {
    const w = WAYSTATIONS[1]
    const id = discoveryPlan(w.x, w.y, [WAYSTATIONS[0].id])
    expect(typeof id).toBe('string')
    expect(discoveryPlan(w.x, w.y, WAYSTATIONS.map((s) => s.id))).toBeNull()
  })
  it('bad coords give null', () => { expect(discoveryPlan(NaN, 0, [])).toBeNull() })
  it('text', () => { expect(discoveryPlanText(4800, 4800, [])).toContain('驿站') })
})
