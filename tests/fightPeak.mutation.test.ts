import { describe, expect, it } from 'vitest'
import { fightPeak } from '../shared/fightPeak'

describe('fightPeak 变异硬化', () => {
  it('伤害为 0 的事件不计为一次命中', () => {
    expect(fightPeak([{ damage: 0 }, { damage: 5 }]).hits).toBe(1)
  })

  it('伤害恰为 1 的事件计为一次命中，并计入峰值与平均', () => {
    expect(fightPeak([{ damage: 1 }])).toEqual({ hits: 1, peak: 1, avg: 1 })
  })
})
