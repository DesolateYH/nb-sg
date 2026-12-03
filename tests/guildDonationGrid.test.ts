import { describe, expect, it } from 'vitest'
import { donationGrid, GRID_DAYS } from '../shared/guildDonationGrid'

describe('guildDonationGrid 近七日捐献格', () => {
  it('固定七格，从最早一天排到今天，捐过的那格为真', () => {
    const grid = donationGrid([94, 96, 100], 100)
    expect(grid).toHaveLength(GRID_DAYS)
    expect(grid).toEqual([true, false, true, false, false, false, true])
  })

  it('同一天多次捐献只占一格，非整数日忽略', () => {
    const grid = donationGrid([100, 100, 99.5, Number.NaN], 100)
    expect(grid).toEqual([false, false, false, false, false, false, true])
  })

  it('非数组捐献记录给全假，非法的今天给空数组', () => {
    expect(donationGrid(null, 100)).toEqual([false, false, false, false, false, false, false])
    expect(donationGrid([100], Number.NaN)).toEqual([])
  })
})
