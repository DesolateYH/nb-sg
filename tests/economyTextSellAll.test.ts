import { describe, it, expect } from 'vitest'
import * as et from '../shared/economyText'

describe('economyText.sellAllEstimateText', () => {
  it('renders a one-line estimate of total buyback value', () => {
    const text = et.sellAllEstimateText([
      { itemId: 'diaopi' as const, count: 2 },   // 40*2=80
      { itemId: 'zhusun' as const, count: 3 },   // 10*3=30
    ])
    expect(text).toContain('110')
    expect(text).toContain('五铢')
  })

  it('renders zero for empty / bad inventory', () => {
    expect(et.sellAllEstimateText([])).toContain('0')
    expect(et.sellAllEstimateText(null as never)).toContain('0')
  })
})
