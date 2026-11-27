import { describe, it, expect } from 'vitest'
import { gearSlotGaps, gearSlotText } from '../shared/companion/gearSlotPlan'
import { emptyEquipped, EQUIP_PARTS } from '../shared/equip'

describe('gearSlotGaps', () => {
  it('reports gaps for empty equipment', () => {
    const rows = gearSlotGaps(emptyEquipped(), 60)
    expect(rows.length).toBe(EQUIP_PARTS.length)
    expect(rows.every((r) => r.gap >= 0)).toBe(true)
  })
  it('hostile input gives empty', () => {
    expect(gearSlotGaps(null, 60)).toEqual([])
    expect(gearSlotGaps(emptyEquipped(), NaN)).toEqual([])
  })
  it('text', () => {
    expect(gearSlotText(emptyEquipped(), 60)).toContain('优先')
  })
})
