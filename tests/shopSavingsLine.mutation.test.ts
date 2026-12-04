import { describe, expect, it } from 'vitest'
import { shopSavingsLine } from '../client/ui/shopSavingsLine'

/** 变异硬化：估算口径里的「每小时击杀数」必须是 60，不能被悄悄改成别的数。 */
describe('shopSavingsLine 变异硬化', () => {
  it('估算注记写明每小时击杀 60 只竹叶青', () => {
    expect(shopSavingsLine(0)).toContain('（按每小时打 60 只竹叶青估算）')
  })
})
