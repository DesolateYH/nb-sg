import { describe, expect, it } from 'vitest'
import { expenseShare } from '../shared/expenseShare'
import type { ReasonTotal } from '../shared/weeklyLedger'

const row = (amount: number, reason: string): ReasonTotal =>
  ({ reason, label: reason, dir: -1, amount }) as unknown as ReasonTotal

describe('expenseShare 变异硬化', () => {
  it('金额为 0 的支出行不进入占比，不产生 0% 的空行', () => {
    expect(expenseShare([row(0, 'a'), row(5, 'b')])).toEqual([{ reason: 'b', label: 'b', percent: 100 }])
  })

  it('六笔等额支出余下的 4% 按原顺序分给前四笔（17/17/17/17/16/16），余数相同时不因比较器翻转', () => {
    const rows = ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => row(1, k))
    expect(expenseShare(rows).map((r) => r.percent)).toEqual([17, 17, 17, 17, 16, 16])
  })
})
