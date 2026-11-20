import { describe, it, expect } from 'vitest'
import {
  upgradeCost,
  maxBuildingLevel,
  canUpgrade,
  upgradeBuilding,
  levelMulPermille,
} from '../shared/homestead/upgrade'
import { HOMESTEAD_MAX_BUILDING_LEVEL } from '../shared/homestead/catalog'
import { place } from '../shared/homestead/layout'
import type { HomesteadLayout } from '../shared/homestead/types'

const home = (): HomesteadLayout => ({ buildings: [], expansions: 0 })

describe('家园建筑升级', () => {
  it('成本随等级递增且有确定的整数曲线（demo 自创数值）', () => {
    expect(upgradeCost('liangtian', 1)).toBe(102)
    expect(upgradeCost('liangtian', 2)).toBe(204)
    expect(upgradeCost('zhuzhai', 1)).toBe(150)
    expect(upgradeCost('liangtian', 2)).toBeGreaterThan(upgradeCost('liangtian', 1))
  })

  it('坏 id / 坏等级一律不报价', () => {
    expect(upgradeCost('nope' as never, 1)).toBe(0)
    expect(upgradeCost('__proto__' as never, 1)).toBe(0)
    expect(upgradeCost('liangtian', Number.NaN)).toBe(0)
    expect(upgradeCost('liangtian', -1)).toBe(0)
    expect(upgradeCost('liangtian', 1.5)).toBe(0)
    expect(upgradeCost('liangtian', Infinity)).toBe(0)
  })

  it('装饰不可升级，功能与产出建筑可升到 MAX', () => {
    expect(maxBuildingLevel('shiliu')).toBe(1)
    expect(maxBuildingLevel('denglong')).toBe(1)
    expect(maxBuildingLevel('liangtian')).toBe(HOMESTEAD_MAX_BUILDING_LEVEL)
    expect(maxBuildingLevel('zhuzhai')).toBe(HOMESTEAD_MAX_BUILDING_LEVEL)
    expect(maxBuildingLevel('nope' as never)).toBe(0)
  })

  it('canUpgrade 拒绝满级、装饰、坏建筑和家园等级不够', () => {
    expect(canUpgrade({ id: 'liangtian', gx: 3, gy: 3, level: 1 }, 2).ok).toBe(true)
    expect(canUpgrade({ id: 'liangtian', gx: 3, gy: 3, level: 3 }, 9).ok).toBe(false)
    expect(canUpgrade({ id: 'shiliu', gx: 3, gy: 3, level: 1 }, 9).ok).toBe(false)
    expect(canUpgrade({ id: 'liangtian', gx: 3, gy: 3, level: 1 }, 1).ok).toBe(false)
    expect(canUpgrade({ id: 'nope' as never, gx: 3, gy: 3, level: 1 }, 9).ok).toBe(false)
    expect(canUpgrade(null as never, 9).ok).toBe(false)
    expect(canUpgrade({ id: 'liangtian', gx: 3, gy: 3, level: 1.5 }, 9).ok).toBe(false)
  })

  it('upgradeBuilding 只升命中那一栋，原布局不变，expansions 保留', () => {
    const base = place(home(), 'zhuzhai', 3, 3, 4)!
    const withField = place({ ...base, expansions: 2 }, 'liangtian', 7, 3, 4)!
    const r = upgradeBuilding(withField, 7, 3, 4)
    expect(r.upgraded?.level).toBe(2)
    expect(r.layout.buildings.find((b) => b.id === 'liangtian')?.level).toBe(2)
    expect(r.layout.buildings.find((b) => b.id === 'zhuzhai')?.level).toBe(1)
    expect(r.layout.expansions).toBe(2)
    expect(withField.buildings.find((b) => b.id === 'liangtian')?.level).toBe(1)
  })

  it('空地/坏坐标不升级，原对象原样返回', () => {
    const l = place(home(), 'zhuzhai', 3, 3, 4)!
    const r = upgradeBuilding(l, 0, 0, 9)
    expect(r.upgraded).toBeNull()
    expect(r.layout).toBe(l)
    expect(upgradeBuilding(l, Number.NaN, 3, 9).layout).toBe(l)
    expect(upgradeBuilding(null as never, 3, 3, 9).upgraded).toBeNull()
  })

  it('等级倍率用千分比整数，坏输入退化为 1000（不放大也不缩小）', () => {
    expect(levelMulPermille(1)).toBe(1000)
    expect(levelMulPermille(2)).toBe(1250)
    expect(levelMulPermille(3)).toBe(1500)
    expect(levelMulPermille(9)).toBe(1500)
    expect(levelMulPermille(Number.NaN)).toBe(1000)
    expect(levelMulPermille(0)).toBe(1000)
    expect(levelMulPermille(-2)).toBe(1000)
  })
})
