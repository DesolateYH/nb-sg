import { describe, expect, it } from 'vitest'
import { tipIndexAt } from '../client/ui/tipRotate'

/** 变异硬化：小贴士表不是数组时直接收起，即便时间是好的。 */
describe('tipIndexAt 变异硬化', () => {
  it('小贴士表不是数组时返回 -1，不因时间正常就去遍历', () => {
    expect(tipIndexAt(null as never, 0)).toBe(-1)
    expect(tipIndexAt('x' as never, 100)).toBe(-1)
  })
})
