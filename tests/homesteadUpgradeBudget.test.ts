import { describe, expect, it } from 'vitest'
import { HOMESTEAD_MAX_BUILDING_LEVEL } from '../shared/homestead/catalog'
import { upgradeBudget } from '../shared/homestead/upgradeBudget'
import { upgradeCost } from '../shared/homestead/upgrade'
import type { HomesteadLayout } from '../shared/homestead/types'

const farm = { id: 'liangtian' as const, gx: 0, gy: 0 }
const house = { id: 'zhuzhai' as const, gx: 4, gy: 0 }

describe('homesteadUpgradeBudget 升级总预算', () => {
  it('空家园预算为 0', () => {
    expect(upgradeBudget({ buildings: [], expansions: 0 })).toEqual({ total: 0, count: 0 })
    expect(upgradeBudget(null)).toEqual({ total: 0, count: 0 })
  })

  it('单栋未满级的建筑：预算等于它升到下一级的成本', () => {
    const l: HomesteadLayout = { buildings: [{ ...farm, level: 1 }], expansions: 0 }
    expect(upgradeBudget(l)).toEqual({ total: upgradeCost('liangtian', 1), count: 1 })
  })

  it('满级建筑不计入预算', () => {
    const l: HomesteadLayout = {
      buildings: [{ ...farm, level: HOMESTEAD_MAX_BUILDING_LEVEL }],
      expansions: 0,
    }
    expect(upgradeBudget(l)).toEqual({ total: 0, count: 0 })
  })

  it('多栋建筑的成本相加，计数等于参与升级的栋数', () => {
    const l: HomesteadLayout = {
      buildings: [
        { ...farm, level: 1 },
        { ...house, level: 1 },
      ],
      expansions: 0,
    }
    expect(upgradeBudget(l)).toEqual({
      total: upgradeCost('liangtian', 1) + upgradeCost('zhuzhai', 1),
      count: 2,
    })
  })

  it('未知建筑、等级非法的条目跳过，不计入', () => {
    const l = {
      buildings: [
        { id: 'nope', gx: 0, gy: 0, level: 1 },
        { ...farm, level: 0 },
        null,
        { ...house, level: 1 },
      ],
      expansions: 0,
    } as unknown as HomesteadLayout
    expect(upgradeBudget(l)).toEqual({ total: upgradeCost('zhuzhai', 1), count: 1 })
  })
})
