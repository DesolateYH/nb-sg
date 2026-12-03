import { describe, it, expect } from 'vitest'
import { petFeed, PET_FULL_AT, PET_HUNGER_MAX } from '../shared/petFeed'

describe('petFeed 宠物喂养（demo 自创数值）', () => {
  it('灵草回饱腹 20、亲密度 +2', () => {
    expect(petFeed(40, 'lingcao')).toEqual({ ok: true, hunger: 60, affectionGain: 2 })
  })

  it('饱腹回复封顶在 PET_HUNGER_MAX', () => {
    expect(petFeed(85, 'roujian')).toEqual({ ok: true, hunger: PET_HUNGER_MAX, affectionGain: 1 })
  })

  it('饱腹达到 PET_FULL_AT 拒绝再喂：饱腹与亲密度都不变', () => {
    expect(petFeed(PET_FULL_AT, 'lingcao')).toEqual({ ok: false, hunger: PET_FULL_AT, affectionGain: 0 })
  })

  it('未知食物（含原型链键与非字符串）一律拒绝', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 'nope', null, undefined, 7]) {
      expect(petFeed(30, bad)).toEqual({ ok: false, hunger: 30, affectionGain: 0 })
    }
  })

  it('非有限饱腹按空腹 0 处理；越界负数夹到 0；都再加回复量', () => {
    expect(petFeed(Number.NaN, 'lingcao')).toEqual({ ok: true, hunger: 20, affectionGain: 2 })
    expect(petFeed(-5, 'lingcao')).toEqual({ ok: true, hunger: 20, affectionGain: 2 })
    expect(petFeed(Infinity, 'lingcao')).toEqual({ ok: true, hunger: 20, affectionGain: 2 })
  })
})
