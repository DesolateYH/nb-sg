import { describe, it, expect } from 'vitest'
import { BUYBACK } from '../shared/npc'
import { recipeById } from '../shared/lifeRecipes'
import { materialOpportunityCost, processNetValue, isProfitable } from '../shared/lifeEconomy'

// 变异硬化：静态表的数据都合法，所以这些守卫要靠临时改脏再还原来构造可达的场景：
// 非有限收购价按 0 计、非安全整数的材料/产出/副产品件数不计、副产品概率 NaN 按无副产品、
// 净赚恰好为 0 不算赚、净赚为负不算赚。改动后用 finally 还原，不留状态。
type Loose = Record<string, unknown>

function patchValue(target: object, key: string, value: unknown, fn: () => void): void {
  const o = target as Loose
  const old = o[key]
  try {
    o[key] = value
    fn()
  } finally {
    o[key] = old
  }
}

const price = (id: string): number => {
  const v = (BUYBACK as unknown as Loose)[id]
  expect(typeof v).toBe('number')
  return v as number
}

describe('lifeEconomy 变异硬化', () => {
  it('材料收购价非有限时按 0 计，不让 Infinity 拖垮整条机会成本', () => {
    const zhusi = price('zhusi')
    patchValue(BUYBACK, 'lugao', Number.POSITIVE_INFINITY, () => {
      // p_huichunsan 吃 2 个 lugao + 1 个 zhusi；lugao 价非有限，只剩 zhusi 的价
      expect(materialOpportunityCost('p_huichunsan')).toBe(zhusi)
    })
  })

  it('材料件数非安全整数时跳过该项，不计入机会成本', () => {
    const zhusi = price('zhusi')
    const input = recipeById('p_huichunsan')!.inputs[0] as unknown as Loose
    patchValue(BUYBACK, 'lugao', 10, () => {
      patchValue(input, 'count', 1.5, () => {
        expect(materialOpportunityCost('p_huichunsan')).toBe(zhusi)
      })
    })
  })

  it('产出件数非安全整数时不计产出价值（净赚里少了整条产出那一项）', () => {
    const out = recipeById('p_zhusi')!.output as unknown as Loose
    const zhusi = price('zhusi')
    const base = processNetValue('p_zhusi')
    patchValue(out, 'count', 1.5, () => {
      expect(processNetValue('p_zhusi')).toBe(base - zhusi)
    })
  })

  it('副产品件数非安全整数时副产品不计期望价值', () => {
    const bp = recipeById('p_zhusi')!.byproduct as unknown as Loose
    patchValue(bp, 'count', 0, () => {
      const withoutBp = processNetValue('p_zhusi')
      patchValue(bp, 'count', 1.5, () => {
        expect(processNetValue('p_zhusi')).toBe(withoutBp)
      })
    })
  })

  it('副产品概率为 NaN 时按无副产品计，不让 NaN 传到净赚', () => {
    const bp = recipeById('p_zhusi')!.byproduct as unknown as Loose
    let withoutBp = Number.NaN
    patchValue(bp, 'count', 0, () => {
      withoutBp = processNetValue('p_zhusi')
    })
    expect(Number.isFinite(withoutBp)).toBe(true)
    patchValue(bp, 'chance', Number.NaN, () => {
      expect(processNetValue('p_zhusi')).toBe(withoutBp)
    })
  })

  it('净赚恰好为 0 不算赚；净赚为负也不算赚', () => {
    price('zhusun')
    price('zhusi')
    price('zhuxie')
    patchValue(BUYBACK, 'zhusun', 0, () => {
      patchValue(BUYBACK, 'zhusi', 0, () => {
        patchValue(BUYBACK, 'zhuxie', 0, () => {
          expect(processNetValue('p_zhusi')).toBe(0)
          expect(isProfitable('p_zhusi')).toBe(false)
        })
      })
    })
    patchValue(BUYBACK, 'zhusi', 0, () => {
      expect(processNetValue('p_zhusi')).toBeLessThan(0)
      expect(isProfitable('p_zhusi')).toBe(false)
    })
  })
})
