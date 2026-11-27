import { describe, it, expect } from 'vitest'
import { wuzhuFlow, wuzhuFlowText } from '../shared/companion/wuzhuFlow'

describe('wuzhuFlow', () => {
  it('sums income and expense with safe ints', () => {
    const r = wuzhuFlow([{ kind: 'in', amount: 100 }, { kind: 'out', amount: 40 }, { kind: 'in', amount: 10 }])
    expect(r).toEqual({ income: 110, expense: 40, net: 70 })
  })
  it('bad entries skipped', () => {
    expect(wuzhuFlow(null)).toEqual({ income: 0, expense: 0, net: 0 })
    expect(wuzhuFlow([{ kind: 'in', amount: NaN }, { kind: 'bad', amount: 5 }])).toEqual({ income: 0, expense: 0, net: 0 })
  })
  it('text', () => { expect(wuzhuFlowText([{ kind: 'in', amount: 10 }])).toContain('净') })
})
