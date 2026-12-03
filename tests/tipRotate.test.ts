import { describe, expect, it } from 'vitest'
import { TIP_PERIOD_MS, tipIndexAt, type Tip } from '../client/ui/tipRotate'

const TIPS: Tip[] = [
  { id: 'a', text: 'A' },
  { id: 'b', text: 'B' },
  { id: 'c', text: 'C' },
]

describe('tipIndexAt 轮换', () => {
  it('每个周期换一条，按表里的顺序依次出现', () => {
    expect(tipIndexAt(TIPS, 0)).toBe(0)
    expect(tipIndexAt(TIPS, TIP_PERIOD_MS)).toBe(1)
    expect(tipIndexAt(TIPS, 2 * TIP_PERIOD_MS)).toBe(2)
  })

  it('同一个周期内读数不变，不会每帧闪', () => {
    expect(tipIndexAt(TIPS, 100)).toBe(tipIndexAt(TIPS, TIP_PERIOD_MS - 1))
  })

  it('轮完一遍就收起（-1），不绕回第一条', () => {
    expect(tipIndexAt(TIPS, 3 * TIP_PERIOD_MS - 1)).toBe(2)
    expect(tipIndexAt(TIPS, 3 * TIP_PERIOD_MS)).toBe(-1)
    expect(tipIndexAt(TIPS, 10 * TIP_PERIOD_MS)).toBe(-1)
  })

  it('没有条目、时间坏了（负数 / NaN / Infinity）都不显示', () => {
    expect(tipIndexAt([], 0)).toBe(-1)
    expect(tipIndexAt(TIPS, -1)).toBe(-1)
    expect(tipIndexAt(TIPS, NaN)).toBe(-1)
    expect(tipIndexAt(TIPS, Infinity)).toBe(-1)
  })

  it('坏条目（缺 id、id 重复）不参与轮换', () => {
    const bad = [{ id: 'a', text: 'A' }, { id: 'a', text: 'dup' }, { text: 'no id' } as unknown as Tip]
    expect(tipIndexAt(bad, 0)).toBe(0)
    // 只剩 'a' 一条可用，轮完之后即收起
    expect(tipIndexAt(bad, TIP_PERIOD_MS)).toBe(-1)
  })

  it('下标指向原表（不是可用条目的序号）', () => {
    const withBad = [{ text: 'no id' } as unknown as Tip, { id: 'x', text: 'X' }]
    expect(tipIndexAt(withBad, 0)).toBe(1)
  })
})
