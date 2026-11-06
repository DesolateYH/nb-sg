import { describe, expect, it } from 'vitest'
import { INVENTORY_SLOTS } from '../shared/constants'
import { BOUNTIES, type BountyDef } from '../shared/bounty'
import { RECIPES, type Recipe } from '../shared/craft'
import { BOARD, SMITH } from '../shared/npc'
import { addItem, countOf } from '../server/inventory'
import { handleBountyClaim, handleBountyTake, handleCraft } from '../server/net'
import { Room, newPlayer, type ClientCtx } from '../server/room'

function craftReady(recipe: Recipe, remaining: number[]) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: p.id, token: p.id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.x = SMITH.x
  p.y = SMITH.y
  p.level = recipe.level
  p.wuzhu = recipe.wuzhu
  recipe.costs.forEach((cost, i) => addItem(p, cost.itemId, cost.count + remaining[i]))
  while (p.inventory.length < INVENTORY_SLOTS) addItem(p, 'yupei', 1)
  return { room, p }
}

describe('第18项第1轮：满包打造事务', () => {
  it.each(RECIPES)('$out：耗尽材料腾出多格后可放入成品', (recipe) => {
    const { room, p } = craftReady(recipe, recipe.costs.map(() => 0))
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    const filler = countOf(p, 'yupei')

    handleCraft(room, p.id, recipe.out)

    expect(countOf(p, recipe.out)).toBe(1)
    expect(p.wuzhu).toBe(0)
    for (const cost of recipe.costs) expect(countOf(p, cost.itemId)).toBe(0)
    expect(countOf(p, 'yupei')).toBe(filler)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS - recipe.costs.length + 1)
    expect(room.events).toContainEqual(expect.objectContaining({ type: 'notice', text: expect.stringContaining('打造出了') }))
  })

  it.each(RECIPES)('$out：只耗尽一格也可成功并保留其余材料', (recipe) => {
    const remaining = recipe.costs.map((_, i) => i === 0 ? 0 : 1)
    const { room, p } = craftReady(recipe, remaining)

    handleCraft(room, p.id, recipe.out)

    expect(countOf(p, recipe.out)).toBe(1)
    expect(p.wuzhu).toBe(0)
    recipe.costs.forEach((cost, i) => expect(countOf(p, cost.itemId)).toBe(remaining[i]))
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
  })

  it.each(RECIPES)('$out：扣材料仍无空格时保留整笔背包与五铢', (recipe) => {
    const { room, p } = craftReady(recipe, recipe.costs.map(() => 1))
    const inventory = p.inventory
    const slots = [...p.inventory]
    const before = structuredClone(p.inventory)

    handleCraft(room, p.id, recipe.out)

    expect(countOf(p, recipe.out)).toBe(0)
    expect(p.wuzhu).toBe(recipe.wuzhu)
    expect(p.inventory).toBe(inventory)
    expect(p.inventory).toEqual(before)
    slots.forEach((slot, i) => {
      expect(p.inventory[i]).toBe(slot)
      expect(slot).toEqual(before[i])
    })
    expect(room.events).toContainEqual(expect.objectContaining({ type: 'notice', text: '背包已满，放不下' }))
  })
})

function bountyReady(def: BountyDef) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: p.id, token: p.id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.x = BOARD.x
  p.y = BOARD.y
  p.level = def.level
  p.wuzhu = 17
  p.exp = 3
  p.stats.bounties = 2
  handleBountyTake(room, p.id, def.id)
  room.events = []
  return { room, p }
}

describe('第18项第2轮：未完成交差的悬赏提示', () => {
  describe.each(Object.values(BOUNTIES))('$id：$title', (def) => {
    it.each([0, def.need - 1])('进度 %i 时按类别提示剩余数量且不结算', (killed) => {
      const { room, p } = bountyReady(def)
      p.bounty!.killed = killed
      const bounty = p.bounty
      const before = {
        bounty: { ...bounty! }, wuzhu: p.wuzhu,
        exp: p.exp, bounties: p.stats.bounties,
      }

      handleBountyClaim(room, p.id)

      expect(room.events).toEqual([{
        type: 'notice', playerId: p.id,
        text: `${def.title} 还差 ${def.need - killed} ${def.kind === 'item' ? '份' : '只'}`,
      }])
      expect(p.bounty).toBe(bounty)
      expect({
        bounty: p.bounty, wuzhu: p.wuzhu,
        exp: p.exp, bounties: p.stats.bounties,
      }).toEqual(before)
    })
  })
})
