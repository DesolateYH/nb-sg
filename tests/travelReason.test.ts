import { describe, expect, it } from 'vitest'
import { travelBlockReason } from '../client/ui/travelReason'

/** 驿站页「发车」按钮为什么现在点不了：空串 = 可以点，非空 = 一句禁用原因。 */
const ok = {
  atStation: true, here: false, known: true, afford: true, fee: 30,
}

describe('travelBlockReason（驿站「发车」）', () => {
  it('站在碑前、目的地踏勘过、五铢够，返回空串可以点', () => {
    expect(travelBlockReason(ok)).toBe('')
  })

  it('不在驿站碑前时先说要站到碑前', () => {
    expect(travelBlockReason({ ...ok, atStation: false })).toBe('要站在驿站碑前才能发车')
  })

  it('就在这座驿站时说明已经到了', () => {
    expect(travelBlockReason({ ...ok, here: true })).toBe('你就在这儿')
  })

  it('没踏勘过的驿站要先走到碑跟前', () => {
    expect(travelBlockReason({ ...ok, known: false })).toBe('还没到过这座驿站，先走到碑跟前踏勘')
  })

  it('五铢不够时点名车费', () => {
    expect(travelBlockReason({ ...ok, afford: false, fee: 60 })).toBe('五铢不够（车费 60）')
  })

  it('多个条件同时不满足时，按「站位 → 本站 → 踏勘 → 五铢」的顺序报第一条', () => {
    expect(travelBlockReason({
      atStation: false, here: true, known: false, afford: false, fee: 60,
    })).toBe('要站在驿站碑前才能发车')
    expect(travelBlockReason({
      atStation: true, here: true, known: false, afford: false, fee: 60,
    })).toBe('你就在这儿')
  })
})
