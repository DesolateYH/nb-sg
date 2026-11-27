import { describe, it, expect } from 'vitest'
import { FERRY_ROUTES } from '../shared/world/coastline'
import {
  SLOTS, slotCount, slotIndex, slotAt, nextSlot, slotName,
} from '../shared/world/wuxia/ferryDistanceCycle'

describe('航程轮换', () => {
  it('槽位表由源表现算、冻结；数量等于源表', () => {
    expect(SLOTS.length).toBe(FERRY_ROUTES.length)
    expect(slotCount()).toBe(FERRY_ROUTES.length)
    expect(SLOTS.every((x) => Object.isFrozen(x))).toBe(true)
  })
  it('tick 取模：0 与第一座，n 回到第一座，负 tick 折正到最后一座', () => {
    const n = SLOTS.length
    expect(slotAt(0)!.id).toBe(SLOTS[0].id)
    expect(slotAt(n)!.id).toBe(SLOTS[0].id)
    expect(slotAt(-1)!.id).toBe(SLOTS[n - 1].id)
  })
  it('坏 tick 返回 null', () => {
    expect(slotAt(NaN)).toBeNull()
    expect(slotAt(Infinity)).toBeNull()
    expect(slotAt('3' as unknown)).toBeNull()
  })
  it('下一个槽位首尾相接；坏 id 返回 null', () => {
    const last = SLOTS[SLOTS.length - 1]
    expect(nextSlot(last.id)!.id).toBe(SLOTS[0].id)
    expect(nextSlot('__proto__')).toBeNull()
    expect(nextSlot(42)).toBeNull()
  })
  it('按 id 查下标与名字：坏 id 退化', () => {
    expect(slotIndex(String(FERRY_ROUTES[0].id))).toBe(0)
    expect(slotName(String(FERRY_ROUTES[0].id))).toBe(SLOTS[0].name)
    expect(slotIndex('nope')).toBe(-1)
    expect(slotName('nope')).toBe('')
  })
})
