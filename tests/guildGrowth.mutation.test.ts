import { describe, expect, it } from 'vitest'
import { fundsForLevel } from '../shared/guildGrowth'

describe('guildGrowth 变异硬化', () => {
  it('等级小数向下取整：1.5 级的门槛按 1 级算（0 资金），不进位成 2 级（2000 资金）', () => {
    expect(fundsForLevel(1.5)).toBe(0)
  })
})
