import { describe, expect, it } from 'vitest'
import { BOUNTIES } from '../shared/bounty'
import { BOUNTY_CELL_UNITS, bountyWuzhuCell } from '../client/ui/bountyInfo'
import { labelUnits } from '../client/ui/hudLabelFit'

/**
 * 悬赏页「赏」那一列是 `.row .v`，CSS 写死 3.5em 且允许折行。
 * 「160 五铢」约 8 个单位，超过 3.5em（约 7 个单位）就会折成两行、把这一行撑高。
 * 这一列的文字必须在宽度上限内；够宽的原样保留。
 */
describe('bountyWuzhuCell — 悬赏「赏」列宽度', () => {
  it('够宽的赏额原样保留', () => {
    expect(bountyWuzhuCell(90)).toBe('90 五铢')
  })

  it('所有悬赏的赏额都不超过列宽上限', () => {
    for (const b of Object.values(BOUNTIES)) {
      expect(labelUnits(bountyWuzhuCell(b.wuzhu))).toBeLessThanOrEqual(BOUNTY_CELL_UNITS)
    }
  })

  it('超宽时末尾补省略号，不会超过上限', () => {
    const cell = bountyWuzhuCell(420)
    expect(cell.endsWith('…')).toBe(true)
    expect(labelUnits(cell)).toBeLessThanOrEqual(BOUNTY_CELL_UNITS)
  })
})
