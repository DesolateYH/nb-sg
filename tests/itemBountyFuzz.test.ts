import { describe, it, expect } from 'vitest'
import { ITEMS, itemName, itemDetail, pickupNoticeText } from '../shared/items'
import { BOUNTIES, bountyOf, isBountyId, type BountyId } from '../shared/bounty'
import { forAll } from './helpers/forAll'
import { protoKey, typeConfusion } from './helpers/hostile'
import type { ItemId } from '../shared/types'

describe('物品/悬赏查表脏数据 fuzz', () => {
  it('isBountyId 只认真实 id，原型链键与脏类型拒绝', () => {
    const p = forAll(protoKey, (k) => isBountyId(k) === Object.prototype.hasOwnProperty.call(BOUNTIES, k),
      { seed: 121, runs: 200 })
    expect(p.ok, JSON.stringify(p.error)).toBe(true)
    const t = forAll(typeConfusion, (v) => isBountyId(v) === (typeof v === 'string' && Object.prototype.hasOwnProperty.call(BOUNTIES, v)),
      { seed: 122, runs: 300 })
    expect(t.ok, JSON.stringify(t.error)).toBe(true)
  })

  it('bountyOf 只返回真定义或 null，与 isBountyId 一致', () => {
    const res = forAll(typeConfusion, (v) => {
      const b = bountyOf(v as BountyId)
      if (b !== null && !Object.values(BOUNTIES).includes(b)) return false
      return (b !== null) === isBountyId(v as BountyId)
    }, { seed: 123, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('物品查询对脏键不抛，合法 id 返回表内名字', () => {
    const res = forAll(typeConfusion, (v) => {
      const name = itemName(v as ItemId)
      const detail = itemDetail(v as ItemId)
      const notice = pickupNoticeText(v as ItemId)
      return typeof name === 'string' && typeof notice === 'string'
        && (detail === null || Object.values(ITEMS).some((it) => it.name === detail.name))
    }, { seed: 124, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
    for (const id of Object.keys(ITEMS) as ItemId[]) expect(itemName(id)).toBe(ITEMS[id].name)
  })
})
