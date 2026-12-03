import { describe, it, expect } from 'vitest'
import { stockHint, HOMESTEAD_STOCK_CAP } from '../shared/homestead/stockHint'

describe('家园产出囤积提示文案', () => {
  it('默认上限 60（demo 自创），未到 80% 为 ok', () => {
    expect(HOMESTEAD_STOCK_CAP).toBe(60)
    expect(stockHint(0)).toEqual({ level: 'ok', text: '产出 0/60' })
    expect(stockHint(47).level).toBe('ok')
  })

  it('达到 80% 为 near，文案提示先取用', () => {
    expect(stockHint(48)).toEqual({ level: 'near', text: '产出快囤满 48/60，记得先去背包取用' })
    expect(stockHint(59).level).toBe('near')
  })

  it('达到上限为 full，显示值封顶在上限', () => {
    expect(stockHint(60)).toEqual({ level: 'full', text: '产出囤满 60/60，先去背包取用再收菜' })
    expect(stockHint(75).text).toBe('产出囤满 60/60，先去背包取用再收菜')
  })

  it('自定义上限同样按 80% 与满额判定', () => {
    expect(stockHint(7, 10).level).toBe('ok')
    expect(stockHint(8, 10).level).toBe('near')
    expect(stockHint(10, 10).level).toBe('full')
  })

  it('坏计数按 0 处理，坏上限回落默认 60', () => {
    for (const c of [-3, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '5' as never]) {
      expect(stockHint(c as number)).toEqual({ level: 'ok', text: '产出 0/60' })
    }
    for (const cap of [0, -1, 2.5, Number.NaN]) {
      expect(stockHint(60, cap as number).level).toBe('full')
      expect(stockHint(60, cap as number).text).toBe('产出囤满 60/60，先去背包取用再收菜')
    }
  })
})
