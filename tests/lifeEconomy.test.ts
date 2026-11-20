import { describe, it, expect } from 'vitest'
import {
  PROCESS_TIME_S, processNetValue, isProfitable, materialOpportunityCost,
  netPerMinute, chainNetValue, bestRecipeFor, processVsSellText,
} from '../shared/lifeEconomy'
import type { ItemId } from '../shared/types'

const RECIPES = [
  'p_zhusi', 'p_lugao', 'p_tieding', 'p_yufen', 'p_huichunsan', 'p_yufu',
] as const

describe('加工链经济', () => {
  it('每道工序都净赚：成品 - 吃掉的材料 + 副产品期望值', () => {
    expect(RECIPES.map(processNetValue)).toEqual([14, 27, 40, 28, 50, 91])
    for (const id of RECIPES) expect(isProfitable(id)).toBe(true)
    for (const bad of ['toString', '', null, 42] as any[]) {
      expect(processNetValue(bad)).toBe(0)
      expect(isProfitable(bad)).toBe(false)
    }
  })

  it('直接卖原料的机会成本逐方子核对', () => {
    expect(materialOpportunityCost('p_zhusi')).toBe(30) // 3 竹笋 ×10
    expect(materialOpportunityCost('p_huichunsan')).toBe(210) // 2 芦膏×84 + 竹丝×42
    expect(materialOpportunityCost('p_yufu')).toBe(329) // 2 玉粉×92 + 铁锭×145
    for (const bad of ['toString', null, 42] as any[]) expect(materialOpportunityCost(bad)).toBe(0)
  })

  it('工位工时与每分钟净收益：工位越慢不代表越赚', () => {
    expect(PROCESS_TIME_S).toEqual({ cook: 8, carve: 10, forge: 12 })
    expect(netPerMinute('p_zhusi')).toBe(105)
    expect(netPerMinute('p_huichunsan')).toBe(375)
    expect(netPerMinute('p_yufu')).toBe(546)
    for (const bad of ['toString', null, 42] as any[]) expect(netPerMinute(bad)).toBe(0)
  })

  it('整条链各做一次的净增之和', () => {
    expect(chainNetValue('zhusun')).toBe(64)
    expect(chainNetValue('lugen')).toBe(77)
    expect(chainNetValue('canyu')).toBe(119)
    expect(chainNetValue('chitiekuang')).toBe(131)
    for (const bad of ['wuzhu', 'toString', null, 42] as any[]) expect(chainNetValue(bad)).toBe(0)
  })

  it('一种料该往哪道工序走：挑净赚最多的下一跳', () => {
    expect(bestRecipeFor('lugao' as ItemId)).toBe('p_huichunsan')
    expect(bestRecipeFor('zhusun' as ItemId)).toBe('p_zhusi')
    expect(bestRecipeFor('canyu' as ItemId)).toBe('p_yufen')
    expect(bestRecipeFor('yufu' as ItemId)).toBe(null) // 成品没有下一跳
    for (const bad of ['toString', null, 42] as any[]) expect(bestRecipeFor(bad)).toBe(null)
  })

  it('加工与直接卖的对照文案', () => {
    expect(processVsSellText('p_zhusi')).toBe('加工净赚 14 五铢，直接卖原料得 30 五铢')
    expect(processVsSellText('p_huichunsan')).toBe('加工净赚 50 五铢，直接卖原料得 210 五铢')
    for (const bad of ['toString', null, 42] as any[]) expect(processVsSellText(bad)).toBe('')
  })
})
