import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleCraft } from '../server/net'
import { SMITH } from '../shared/npc'
import { recipeOf } from '../shared/craft'
import { addItem } from '../server/inventory'

function setup(level: number) {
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
  for (const c of r.costs) addItem(p, c.itemId, c.count)
  p.wuzhu = r.wuzhu
  p.level = level
  return { room, p, r }
}

describe('打造等级守门', () => {
  it('等级非有限时不造高阶物品，不被绕过门槛', () => {
    const { room, p, r } = setup(NaN)
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(false)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('级'))).toBe(true)
  })

  it('等级够时照常打造', () => {
    const level = recipeOf('chitiezhongjian')!.level
    const { room, p, r } = setup(level)
    handleCraft(room, 'p1', r.out)
    expect(p.inventory.some((s) => s.itemId === r.out)).toBe(true)
  })
})
