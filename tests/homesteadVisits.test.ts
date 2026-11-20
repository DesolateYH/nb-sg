import { describe, it, expect } from 'vitest'
import {
  hasGuestRoom,
  visitGoodwill,
  visitReward,
  canVisit,
  visitText,
} from '../shared/homestead/visits'
import { charmScore } from '../shared/homestead/comfort'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id']): PlacedBuilding => ({ id, gx: 0, gy: 0, level: 1 })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园拜访', () => {
  it('hasGuestRoom 认客舍，坏条目不算', () => {
    expect(hasGuestRoom(home([b('keshe')]))).toBe(true)
    expect(hasGuestRoom(home([b('zhuzhai')]))).toBe(false)
    expect(hasGuestRoom(home([null as never]))).toBe(false)
    expect(hasGuestRoom(null as never)).toBe(false)
  })

  it('好感度由装饰、客舍与来客等级派生，封顶 100', () => {
    const empty = home([])
    expect(visitGoodwill(empty, 10)).toBe(20)
    expect(visitGoodwill(home([b('keshe')]), 10)).toBe(40)
    expect(visitGoodwill(home([b('shiliu'), b('denglong')]), 10)).toBe(30)
    expect(visitGoodwill(home(Array.from({ length: 50 }, () => b('shuijing'))), 25)).toBe(100)
    expect(visitGoodwill(empty, 999)).toBe(35)
  })

  it('坏等级 / 坏布局不给出隐藏收益', () => {
    expect(visitGoodwill(home([]), Number.NaN)).toBe(10)
    expect(visitGoodwill(home([]), -5)).toBe(10)
    expect(visitGoodwill(null as never, 10)).toBe(20)
    expect(visitGoodwill(home([]), Number.POSITIVE_INFINITY)).toBe(10)
  })

  it('奖励逐日递减、同一主人重复再减半，防止刷好友', () => {
    const h = home([b('keshe'), b('shiliu')])
    const first = visitReward(h, 10, 0, 0)
    expect(first.wuzhu).toBeGreaterThan(0)
    expect(first.exp).toBeGreaterThan(0)
    expect(visitReward(h, 10, 1, 0).wuzhu).toBeLessThan(first.wuzhu)
    expect(visitReward(h, 10, 4, 0).wuzhu).toBeLessThan(visitReward(h, 10, 1, 0).wuzhu)
    expect(visitReward(h, 10, 0, 1).wuzhu).toBeLessThan(first.wuzhu)
    expect(visitReward(h, 10, 99, 99).wuzhu).toBe(0)
  })

  it('canVisit 拒绝自访与坏 id，正常好友放行', () => {
    expect(canVisit('a', 'b').ok).toBe(true)
    expect(canVisit('a', 'a').ok).toBe(false)
    expect(canVisit('', 'b').ok).toBe(false)
    expect(canVisit('a', null as never).ok).toBe(false)
    expect(canVisit(123 as never, 'b').ok).toBe(false)
  })

  it('自访没有奖励也没有聊天文案；文案带好感与收益、无 NaN', () => {
    const h = home([b('keshe')])
    const self = visitReward(h, 10, 0, 0, true)
    expect(self).toEqual({ wuzhu: 0, exp: 0, text: '' })
    const t = visitText(h, 10, 0, 0)
    expect(t).toContain(String(visitGoodwill(h, 10)))
    expect(t).toContain('五铢')
    expect(t).not.toContain('NaN')
    expect(charmScore(h)).toBe(0)
  })
})
