import { describe, expect, it } from 'vitest'
import { touchLayout } from '../client/ui/touchLayout'

/**
 * slotCount 来自职业招式数（3~7），但坏配置/滚动发布的新职业可能给出
 * 非整数、负数或天文数字：非整数会多排一颗、负数没有按钮、天文数字直接
 * 把 for 循环跑成挂起。入口夹一下，合法值一个像素都不动。
 */

const slots = (n: number) => touchLayout(390, 844, n).buttons.filter((b) => b.slot >= 0)

describe('touchLayout slotCount 守门', () => {
  it('合法槽位数逐像素不变', () => {
    expect(slots(3)).toHaveLength(3)
    expect(slots(7)).toHaveLength(7)
  })

  it('非整数向下取整，不多排一颗', () => {
    expect(slots(3.7)).toHaveLength(3)
    expect(slots(0.9)).toHaveLength(0)
  })

  it('负数与非有限值退化成 0 颗', () => {
    expect(slots(-2)).toHaveLength(0)
    expect(slots(NaN)).toHaveLength(0)
    expect(slots(Infinity)).toHaveLength(0)
  })

  it('天文数字被封顶，不会挂起或生成上亿个按钮', () => {
    expect(slots(50000).length).toBeLessThanOrEqual(16)
  })
})
