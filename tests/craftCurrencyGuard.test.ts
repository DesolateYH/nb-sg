import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleCraft } from '../server/net'
import { SMITH } from '../shared/npc'
import { recipeOf } from '../shared/craft'
import { addItem } from '../server/inventory'

function setup(wuzhu: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.x = SMITH.x
  p.y = SMITH.y
  const r = recipeOf('chitiezhongjian')!
  p.level = r.level
  for (const c of r.costs) addItem(p, c.itemId, c.count)
  p.wuzhu = wuzhu
  return { room, p, r }
}

describe('打造费用的数值守门', () => {
  it('五铢非有限时不放行，材料也不被动掉', () => {
    const { room, p, r } = setup(NaN)
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(false)
    expect(p.inventory.some((s) => s.itemId === r.costs[0].itemId)).toBe(true)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('五铢不够'))).toBe(true)
  })

  it('钱够时照常打造并扣款', () => {
    const price = recipeOf('chitiezhongjian')!.wuzhu
    const { room, p, r } = setup(price + 10)
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(true)
    expect(p.wuzhu).toBe(10)
  })
})
