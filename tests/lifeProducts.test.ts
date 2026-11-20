import { describe, it, expect } from 'vitest'
import {
  isLifeProduct, productTier, productValue, productUseText, healAmountOf,
} from '../shared/lifeProducts'
import { liquidationValue } from '../shared/npc'
import { itemDetail, itemName } from '../shared/items'
import type { ItemId } from '../shared/types'

const HALF = ['zhusi', 'lugao', 'yufen', 'tieding'] as ItemId[]
const FINAL = ['huichunsan', 'yufu'] as ItemId[]
const SIDE = ['zhuxie', 'luzha', 'suiyu', 'kuangzha'] as ItemId[]
const ALL = [...HALF, ...FINAL, ...SIDE]

describe('生活职业产物', () => {
  it('十件产物都在表内；原料与原型链键不在', () => {
    for (const id of ALL) expect(isLifeProduct(id)).toBe(true)
    for (const id of ['zhusun', 'chitiekuang', 'wuzhu', 'jinchuangyao'] as ItemId[]) {
      expect(isLifeProduct(id)).toBe(false)
    }
    for (const bad of ['toString', '__proto__', '', null, 42] as any[]) {
      expect(isLifeProduct(bad)).toBe(false)
    }
  })

  it('分档：四半成品、两成品、四副产品；原料没有档', () => {
    for (const id of HALF) expect(productTier(id)).toBe('半成品')
    for (const id of FINAL) expect(productTier(id)).toBe('成品')
    for (const id of SIDE) expect(productTier(id)).toBe('副产品')
    expect(productTier('zhusun' as ItemId)).toBe('')
    for (const bad of ['toString', null, 42] as any[]) expect(productTier(bad)).toBe('')
  })

  it('收购价来自货郎表；非产物给 0，坏输入给 0', () => {
    expect(productValue('zhusi' as ItemId)).toBe(42)
    expect(productValue('lugao' as ItemId)).toBe(84)
    expect(productValue('yufu' as ItemId)).toBe(420)
    expect(productValue('zhuxie' as ItemId)).toBe(4)
    expect(productValue('zhusun' as ItemId)).toBe(0)
    for (const bad of ['toString', null, 42] as any[]) expect(productValue(bad)).toBe(0)
  })

  it('用途文案：成品说一下怎么用，半成品说能卖多少钱', () => {
    expect(productUseText('huichunsan' as ItemId)).toContain('恢复 120')
    expect(productUseText('zhusi' as ItemId)).toContain('42')
    expect(productUseText('yufu' as ItemId)).toContain('420')
    expect(productUseText('zhusun' as ItemId)).toBe('')
    for (const bad of ['toString', null, 42] as any[]) expect(productUseText(bad)).toBe('')
  })

  it('回春散直接复用既有 heal 用法：回血 120，比金创药高一档', () => {
    expect(healAmountOf('huichunsan' as ItemId)).toBe(120)
    expect(healAmountOf('jinchuangyao' as ItemId)).toBe(100)
    expect(healAmountOf('zhusi' as ItemId)).toBe(0)
    for (const bad of ['toString', null, 42] as any[]) expect(healAmountOf(bad)).toBe(0)
    expect(itemDetail('huichunsan' as ItemId)?.useText).toBe('恢复 120 点生命')
    expect(itemName('huichunsan' as ItemId)).toBe('回春散')
  })

  it('产物接进货郎通道：整包卖出的报价等于逐件收购价之和', () => {
    const inv = [
      { itemId: 'yufu' as ItemId, count: 2 },
      { itemId: 'zhuxie' as ItemId, count: 3 },
      { itemId: 'wuzhu' as ItemId, count: 999 }, // 货币不收
    ]
    expect(liquidationValue(inv)).toBe(420 * 2 + 4 * 3)
  })
})
