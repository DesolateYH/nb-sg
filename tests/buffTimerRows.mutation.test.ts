import { describe, expect, it } from 'vitest'
import { STATUSES } from '../shared/status'
import type { StatusNet } from '../shared/protocol'
import { buffTimerRows } from '../client/ui/buffTimers'

const anyId = Object.keys(STATUSES)[0]!

const rowsOf = (n: number): StatusNet[] =>
  Array.from({ length: n }, (_, i) => ({ id: anyId, remain: 1 + i } as unknown as StatusNet))

describe('buffTimerRows — 变异硬化（负剩余与非法上限）', () => {
  it('负剩余秒数夹到 0，不印出负号（0.0s，不是 -1.0s）', () => {
    const [row] = buffTimerRows([{ id: anyId, remain: -1 } as unknown as StatusNet])
    expect(row!.remain).toBe('0.0s')
  })

  it('上限非有限（NaN）时退回默认 4 行，而不是一行都不显示', () => {
    expect(buffTimerRows(rowsOf(6), Number.NaN)).toHaveLength(4)
  })
})
