import { describe, expect, it } from 'vitest'
import { buyPlan, wishlistGap } from '../shared/merchantBuyPlan'
import { STOCK } from '../shared/npc'

const K = Object.keys(STOCK)[0] as keyof typeof STOCK
const price = STOCK[K] as number

describe('merchantBuyPlan 变异硬化：五铢为 0、清单项守卫与清单总价', () => {
  it('五铢恰为 0 是合法输入：买不起但仍给出清单行', () => {
    const plan = buyPlan(0, [{ itemId: K, count: 2 }])
    expect(plan).not.toBeNull()
    expect(plan?.lines).toHaveLength(1)
    expect(plan?.lines[0].bought).toBe(0)
  })

  it('五铢为 0 时愿望清单缺口等于整张清单的全额', () => {
    expect(wishlistGap(0, [{ itemId: K, count: 2 }])).toBe(price * 2)
  })

  it('非整数五铢返回 null，不因 typeof 通过而放行', () => {
    expect(wishlistGap(1.5, [{ itemId: K, count: 2 }])).toBeNull()
  })

  it('清单里的 null 项被跳过，不抛 TypeError', () => {
    const plan = buyPlan(100, [null as never])
    expect(plan).not.toBeNull()
    expect(plan?.lines).toEqual([])
  })

  it('货郎卖的合法清单项计入缺口（不被当作无效项跳过）', () => {
    expect(wishlistGap(0, [{ itemId: K, count: 2 }])).toBeGreaterThan(0)
  })
})
