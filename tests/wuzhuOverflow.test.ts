import { describe, it, expect } from 'vitest'
import { wuzhuAddSafe } from '../server/inventory'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopSell, handleBountyClaim } from '../server/net'
import { addItem } from '../server/inventory'
import { MERCHANT, BOARD, BUYBACK, STOCK } from '../shared/npc'
import { bountyOf } from '../shared/bounty'

const ctx = (id: string): ClientCtx => ({
  id, token: id, send: () => {}, sendRaw: () => {}, inputQueue: [],
  lastSeqAccepted: -1, lastAckSeq: -1, inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
})

function atNpc(x: number, y: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = x
  p.y = y
  return { room, p }
}

describe('wuzhuAddSafe', () => {
  it('只有加完仍是安全整数才放行', () => {
    expect(wuzhuAddSafe(100, 50)).toBe(true)
    expect(wuzhuAddSafe(Number.MAX_SAFE_INTEGER, 1)).toBe(false)
    expect(wuzhuAddSafe(NaN, 1)).toBe(false)
    expect(wuzhuAddSafe(100, Infinity)).toBe(false)
    expect(wuzhuAddSafe(100, 0.5)).toBe(false)
  })
})

describe('卖货的五铢溢出', () => {
  it('满了就不成交：货还在、钱不变，并说明原因', () => {
    const { room, p } = atNpc(MERCHANT.x, MERCHANT.y)
    const item = Object.keys(BUYBACK).find((k) => STOCK[k as keyof typeof STOCK] === undefined) as keyof typeof BUYBACK
    addItem(p, item, 1)
    p.wuzhu = Number.MAX_SAFE_INTEGER
    const before = p.inventory.length

    handleShopSell(room, 'p1', 0, 1)

    expect(p.wuzhu).toBe(Number.MAX_SAFE_INTEGER)
    expect(p.inventory.length).toBe(before)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('上限'))).toBe(true)
  })
})

describe('交差的五铢溢出', () => {
  it('满了就不交差：悬赏还留着，钱不变', () => {
    const { room, p } = atNpc(BOARD.x, BOARD.y)
    const def = bountyOf('zhuyeqing')!
    p.level = def.level
    p.bounty = { id: def.id, killed: def.need }
    p.wuzhu = Number.MAX_SAFE_INTEGER

    handleBountyClaim(room, 'p1')

    expect(p.wuzhu).toBe(Number.MAX_SAFE_INTEGER)
    expect(p.bounty).not.toBeNull()
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('上限'))).toBe(true)
  })
})
