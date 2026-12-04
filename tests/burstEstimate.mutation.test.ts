import { describe, expect, it } from 'vitest'
import { burstDamageOver } from '../shared/burstEstimate'

describe('爆发估算变异硬化：时间参数守卫', () => {
  it('负秒数与无限秒数都返回 0，不做反向或无限次出招累加', () => {
    expect(burstDamageOver('jianshi', 1, 10, -5)).toBe(0)
    expect(burstDamageOver('jianshi', 1, 10, Number.POSITIVE_INFINITY)).toBe(0)
  })
})
