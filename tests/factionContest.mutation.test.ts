import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { CONTEST, factionName, factionZoneAt } from '../shared/factionContest'

describe('factionContest 变异硬化', () => {
  it('阵营名查表：魏为魏；原型链键（toString）返回空串而不是函数', () => {
    expect(factionName('wei')).toBe('魏')
    expect(factionName('toString' as never)).toBe('')
  })

  it('剩余秒数按整秒向下取整：过了整 1 秒后剩余 cycleS−1，不是 cycleS−2', () => {
    expect(factionZoneAt(TICK_RATE + 1, 'bamboo')?.remainS).toBe(CONTEST.cycleS - 1)
  })

  it('小数 tick 先向下取整再算时段：第 2 秒前半 tick 仍算第 1 秒，剩余 cycleS−1', () => {
    expect(factionZoneAt(2 * TICK_RATE - 0.5, 'bamboo')?.remainS).toBe(CONTEST.cycleS - 1)
  })
})
