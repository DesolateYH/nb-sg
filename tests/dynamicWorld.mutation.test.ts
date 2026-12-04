import { describe, expect, it } from 'vitest'
import { dynamicWorldSummary } from '../shared/dynamicWorld'
import { factionName, factionZoneAt } from '../shared/factionContest'

describe('dynamicWorld 变异硬化', () => {
  it('传入地带时状态行带上该地带的归属阵营', () => {
    const hold = factionZoneAt(0, 'bamboo')
    expect(hold).not.toBeNull()
    expect(dynamicWorldSummary(0, 'bamboo')).toContain(`${factionName(hold!.holder)}国`)
  })
})
