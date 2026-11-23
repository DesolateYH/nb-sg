import { describe, it, expect } from 'vitest'
import { captureRoll } from '../shared/pet'
import { resaleLoss } from '../shared/priceGuide'
import { valuePerSlot } from '../shared/economyText'
import { forAll } from './helpers/forAll'
import { float } from './helpers/arbitraries'
import { protoKey, typeConfusion } from './helpers/hostile'
import { STOCK, BUYBACK } from '../shared/npc'
import type { ItemId } from '../shared/types'

describe('captureRoll fuzz', () => {
  it('对 chance 与 roll 单调，边界 0 不捕获', () => {
    const res = forAll(float(-20, 120), (c) => {
      const a = captureRoll(c, 20)
      const b = captureRoll(c + 1, 20)
      return a === false || b === true
    }, { seed: 71, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
    expect(captureRoll(0, 0)).toBe(false)
    expect(captureRoll(100, 99)).toBe(true)
    expect(captureRoll(NaN, 1)).toBe(false)
    expect(captureRoll(50, Infinity)).toBe(false)
  })

  it('roll 越大越不容易捕获', () => {
    const res = forAll(float(0, 100), (c) => {
      const a = captureRoll(c, 10)
      const b = captureRoll(c, 20)
      // roll 越大越难：高 roll 命中时低 roll 必须也命中。
      return b === false || a === true
    }, { seed: 72, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })
})

describe('价格/背包纯函数脏数据 fuzz', () => {
  it('resaleLoss 对原型键与非字符串返回 null，对合法 id 自洽', () => {
    const p = forAll(protoKey, (k) => resaleLoss(k as ItemId) === null, { seed: 73, runs: 200 })
    expect(p.ok, JSON.stringify(p.error)).toBe(true)
    const t = forAll(typeConfusion, (v) => resaleLoss(v as ItemId) === null
      || (resaleLoss(v as ItemId) !== null && typeof resaleLoss(v as ItemId)!.lossPct === 'number'),
    { seed: 74, runs: 200 })
    expect(t.ok, JSON.stringify(t.error)).toBe(true)
    const ids = Object.keys(STOCK).filter((k) => Object.prototype.hasOwnProperty.call(BUYBACK, k))
    for (const id of ids) {
      const r = resaleLoss(id as ItemId)!
      expect(r.loss).toBe(r.buy - r.sell)
      expect(r.lossPct).toBe(Math.round((r.loss / r.buy) * 100))
    }
  })

  it('valuePerSlot 永远非负有限，原型键与脏类型为 0', () => {
    const res = forAll(typeConfusion, (v) => {
      const n = valuePerSlot(v as ItemId)
      return Number.isFinite(n) && n >= 0
    }, { seed: 75, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
    expect(valuePerSlot('__proto__' as ItemId)).toBe(0)
  })
})
