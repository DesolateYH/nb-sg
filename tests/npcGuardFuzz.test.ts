import { describe, it, expect } from 'vitest'
import { MERCHANT, NPC_RANGE, nearNpc, isStockItem, STOCK } from '../shared/npc'
import { forAll } from './helpers/forAll'
import { float } from './helpers/arbitraries'
import { typeConfusion, protoKey } from './helpers/hostile'
import { type Rng } from './helpers/rng'

describe('NPC 守门函数 fuzz', () => {
  it('isStockItem 只认 STOCK 自有键，原型链与脏类型都拒绝', () => {
    const r = forAll(typeConfusion, (v) => isStockItem(v) === (typeof v === 'string' && Object.prototype.hasOwnProperty.call(STOCK, v)),
      { seed: 51, runs: 300 })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
    const p = forAll(protoKey, (k) => isStockItem(k) === Object.prototype.hasOwnProperty.call(STOCK, k),
      { seed: 52, runs: 200 })
    expect(p.ok, JSON.stringify(p.error)).toBe(true)
    expect(isStockItem(Object.keys(STOCK)[0])).toBe(true)
  })

  it('nearNpc 边界含等号，非有限坐标与坏 npc 拒绝', () => {
    expect(nearNpc(MERCHANT, MERCHANT.x + NPC_RANGE, MERCHANT.y)).toBe(true)
    expect(nearNpc(MERCHANT, MERCHANT.x + NPC_RANGE + 0.001, MERCHANT.y)).toBe(false)
    expect(nearNpc(MERCHANT, NaN, 1)).toBe(false)
    expect(nearNpc(MERCHANT, 1, Infinity)).toBe(false)
    expect(nearNpc(null as never, 1, 1)).toBe(false)
  })

  it('nearNpc 与 hypot 判据在随机坐标上一致', () => {
    const arb = (r: Rng) => ({ x: float(-500, 500)(r), y: float(-500, 500)(r) })
    const res = forAll(arb, ({ x, y }) =>
      nearNpc(MERCHANT, x, y) === (Math.hypot(x - MERCHANT.x, y - MERCHANT.y) <= NPC_RANGE),
    { seed: 53, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })
})
