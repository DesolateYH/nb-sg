import { describe, it, expect } from 'vitest'
import { recipeOf } from '../shared/craft'
import { craftMissingText } from '../shared/craft'
import { SMITH } from '../shared/npc'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleCraft } from '../server/net'
import { addItem } from '../server/inventory'
import type { ItemId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function ready(out: ItemId = 'chitiezhongjian') {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = SMITH.x
  p.y = SMITH.y
  const r = recipeOf(out)!
  p.level = r.level
  p.wuzhu = r.wuzhu
  return { room, p, r }
}

describe('打造材料的外部输入守门', () => {
  it('craftMissingText 不把坏 count 槽位算成「有材料」', () => {
    const r = recipeOf('chitiezhongjian')!
    const bad = r.costs.map((c) => ({ itemId: c.itemId, count: NaN }))
    expect(craftMissingText(r, bad)).not.toBe('')
  })

  it('扣材料失败时整笔不做，白拿成品的路被堵住', () => {
    const { room, p, r } = ready()
    // 槽位形状坏到 consumeItem 一律拒（validSlot 不认 NaN count），
    // 而 craftMissingText 若按裸 count 求和就会误以为材料齐了。
    p.inventory = r.costs.map((c) => ({ itemId: c.itemId, count: NaN }))
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(false)
    expect(p.wuzhu).toBe(r.wuzhu)
  })

  it('合法材料仍然照常造出成品', () => {
    const { room, p, r } = ready()
    for (const c of r.costs) addItem(p, c.itemId, c.count)
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(true)
  })
})
