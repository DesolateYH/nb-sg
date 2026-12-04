import { describe, expect, it } from 'vitest'
import { sellRowOrder } from '../client/ui/sellOrder'
import type { InventorySlot } from '../shared/types'

const slot = (itemId: string, count = 1): InventorySlot => ({ itemId, count } as InventorySlot)

/** 货郎「他收」那一半的行序：按收购价从高到低，返回背包下标。 */
describe('sellRowOrder（他收的行序）', () => {
  it('按单件收购价从高到低排，返回的是背包下标', () => {
    const inv = [slot('zhusun', 3), slot('diaopi'), slot('lugen')]
    expect(sellRowOrder(inv)).toEqual([1, 2, 0])
  })

  it('收购价相同时保持背包原来的格位顺序', () => {
    const inv = [slot('zhusun'), slot('diaopi'), slot('zhusun', 2)]
    expect(sellRowOrder(inv)).toEqual([1, 0, 2])
  })

  it('收购表里没有的物品不进列表，原型链键也不算', () => {
    const inv = [slot('nosuch'), slot('lugen'), slot('toString'), slot('constructor')]
    expect(sellRowOrder(inv)).toEqual([1])
  })

  it('背包为空或读数坏了返回空数组', () => {
    expect(sellRowOrder([])).toEqual([])
    expect(sellRowOrder(null)).toEqual([])
    expect(sellRowOrder(undefined)).toEqual([])
    expect(sellRowOrder([null as never, undefined as never])).toEqual([])
  })
})
