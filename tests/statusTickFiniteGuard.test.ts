import { describe, it, expect } from 'vitest'
import { tickStatuses, type StatusInstance } from '../shared/status'

function inst(over: Partial<StatusInstance> = {}): StatusInstance {
  return {
    id: 'zhuihunfengjian', remain: 6, mag: 5, stacks: 1, acc: 2.9,
    ...over,
  }
}

describe('状态跳量的有限性守门', () => {
  it('mag×stacks 溢出成 Infinity 时不把非有限跳量放出去', () => {
    const list = [inst({ mag: 1e308, stacks: 10 })]
    const ticks = tickStatuses(list, 0.2)
    expect(ticks.length).toBeGreaterThan(0)
    expect(ticks.every((t) => Number.isFinite(t.amount))).toBe(true)
  })

  it('NaN 幅度的状态也不产出非有限跳量', () => {
    const list = [inst({ mag: NaN })]
    const ticks = tickStatuses(list, 0.2)
    expect(ticks.every((t) => Number.isFinite(t.amount))).toBe(true)
  })

  it('合法跳量逐位不变', () => {
    const list = [inst({ mag: 5, stacks: 3 })]
    expect(tickStatuses(list, 0.2)[0].amount).toBe(15)
  })
})
