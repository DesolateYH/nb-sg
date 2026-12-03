import { describe, expect, it } from 'vitest'
import { dotTickCountOf, dotTotalOf } from '../shared/dotTotal'

describe('dotTotal 持续伤害总量', () => {
  it('跳数 = 时长 ÷ 跳间隔取整，满 3 秒跳一次', () => {
    expect(dotTickCountOf(9, 3)).toBe(3)
    expect(dotTickCountOf(12, 3)).toBe(4)
    expect(dotTickCountOf(2.9, 3)).toBe(0)
  })

  it('追魂 9 秒每跳 20 点，总量 60；时长不满一跳则为 0', () => {
    expect(dotTotalOf({ id: 'zhuihun', duration: 9, mag: 20 })).toBe(60)
    expect(dotTotalOf({ id: 'zhuihun', duration: 10, mag: 20 })).toBe(60)
    expect(dotTotalOf({ id: 'zhuihun', duration: 2, mag: 20 })).toBe(0)
  })

  it('非持续伤害状态与非法输入总量为 0', () => {
    expect(dotTotalOf({ id: 'fuzu', duration: 3, mag: 0.5 })).toBe(0)
    expect(dotTotalOf({ id: 'zhuihun', duration: NaN, mag: 20 })).toBe(0)
    expect(dotTotalOf({ id: 'toString', duration: 9, mag: 20 } as never)).toBe(0)
  })
})
