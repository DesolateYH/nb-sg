import { afterEach, describe, expect, it, vi } from 'vitest'
import { BOUNTIES } from '../shared/bounty'
import { INVENTORY_SLOTS } from '../shared/constants'
import { GATHER_MAX, GATHER_MIN, GATHER_NODES, GATHER_RESPAWN_S } from '../shared/gather'
import type { PlayerState } from '../shared/types'
import { HOME_STATION, waystationOf } from '../shared/waystation'
import { addItem, consumeSlot, countOf } from '../server/inventory'
import { handleGather, handleTravel } from '../server/net'
import { Room, newPlayer, type ClientCtx } from '../server/room'

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: p.id, token: p.id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  return { room, p }
}

function startMovingAndCasting(p: PlayerState): void {
  p.vx = 12
  p.vy = -4
  p.path = [{ x: p.x + 30, y: p.y + 20 }]
  p.moveTarget = { x: p.x + 50, y: p.y + 40 }
  p.targetId = 'm1'
  p.castRemain = 0.5
  p.castSlot = 0
  p.castTarget = { x: p.x + 60, y: p.y + 30 }
}

afterEach(() => vi.restoreAllMocks())

describe('第18项第3轮：采集事务组合边界审计', () => {
  const node = GATHER_NODES.find((n) => n.item === 'zhusun')!
  const nextNode = GATHER_NODES.find((n) => n.item === node.item && n.id !== node.id)!
  const bounty = BOUNTIES.zhusun
  const yields = [
    { name: '保底数量', random: 0, count: GATHER_MIN },
    { name: '上限数量', random: 0.999999, count: GATHER_MAX },
  ]

  it.each(yields)('$name：满包失败不消耗节点与悬赏，腾格后可重试', ({ random, count }) => {
    const { room, p } = setup()
    p.x = node.x
    p.y = node.y
    p.bounty = { id: bounty.id, killed: bounty.need - 1 }
    expect(addItem(p, 'yupei', INVENTORY_SLOTS)).toBe(true)
    const before = structuredClone(p)
    const dirty = vi.spyOn(room, 'markDirty')
    vi.spyOn(Math, 'random').mockReturnValue(random)

    handleGather(room, p.id, node.id)

    expect(p).toEqual(before)
    expect(room.gatherCd.has(node.id)).toBe(false)
    expect(dirty).not.toHaveBeenCalled()
    expect(room.events).toEqual([{ type: 'notice', playerId: p.id, text: '背包已满，放不下' }])

    expect(consumeSlot(p, 0)).toBe(true)
    room.events = []
    handleGather(room, p.id, node.id)

    expect(countOf(p, node.item)).toBe(count)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(p.bounty.killed).toBe(bounty.need)
    expect(p.wuzhu).toBe(before.wuzhu)
    expect(p.exp).toBe(before.exp)
    expect(room.gatherCd.get(node.id)).toBe(GATHER_RESPAWN_S)
    expect(dirty).toHaveBeenCalledWith(p.id)
    expect(room.events.filter((e) => e.type === 'notice' && e.text.includes('已够'))).toHaveLength(1)
  })

  it.each(yields)('$name：满包可叠入已有材料栈，后续采集不重复完成悬赏', ({ random, count }) => {
    const { room, p } = setup()
    p.x = node.x
    p.y = node.y
    p.bounty = { id: bounty.id, killed: bounty.need - 1 }
    expect(addItem(p, node.item, 2)).toBe(true)
    expect(addItem(p, 'yupei', INVENTORY_SLOTS - 1)).toBe(true)
    vi.spyOn(Math, 'random').mockReturnValue(random)

    handleGather(room, p.id, node.id)

    expect(countOf(p, node.item)).toBe(2 + count)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(p.bounty.killed).toBe(bounty.need)
    expect(room.gatherCd.get(node.id)).toBe(GATHER_RESPAWN_S)

    p.x = nextNode.x
    p.y = nextNode.y
    handleGather(room, p.id, nextNode.id)

    expect(countOf(p, node.item)).toBe(2 + 2 * count)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(p.bounty.killed).toBe(bounty.need)
    expect(room.gatherCd.get(nextNode.id)).toBe(GATHER_RESPAWN_S)
    expect(room.events.filter((e) => e.type === 'notice' && e.text.includes('已够'))).toHaveLength(1)
  })
})

describe('第18项第3轮：驿站事务组合边界审计', () => {
  it.each(['未踏勘', '钱不足'])('%s拒绝发车时保留五铢和全部在途状态', (reason) => {
    const { room, p } = setup()
    const here = waystationOf(HOME_STATION)!
    const dest = waystationOf('guji3')!
    p.x = here.x
    p.y = here.y
    p.visited = reason === '未踏勘' ? [here.id] : [here.id, dest.id]
    p.wuzhu = reason === '未踏勘' ? dest.fee : dest.fee - 1
    startMovingAndCasting(p)
    const before = structuredClone(p)
    const dirty = vi.spyOn(room, 'markDirty')

    handleTravel(room, p.id, dest.id)

    expect(p).toEqual(before)
    expect(dirty).not.toHaveBeenCalled()
    expect(room.events).toEqual([expect.objectContaining({
      type: 'notice', text: expect.stringContaining(reason === '未踏勘' ? '还没到过' : '五铢不够'),
    })])
  })

  it.each([
    { from: HOME_STATION, to: 'xigu2' },
    { from: HOME_STATION, to: 'guji3' },
    { from: 'xigu2', to: HOME_STATION },
  ])('$from → $to：五铢恰好等于车费时成功并清除在途状态', ({ from, to }) => {
    const { room, p } = setup()
    const here = waystationOf(from)!
    const dest = waystationOf(to)!
    p.x = here.x
    p.y = here.y
    p.visited = [here.id, dest.id]
    p.wuzhu = dest.fee
    startMovingAndCasting(p)
    const dirty = vi.spyOn(room, 'markDirty')

    handleTravel(room, p.id, dest.id)

    expect(p.wuzhu).toBe(0)
    expect({ x: p.x, y: p.y }).toEqual({ x: dest.x, y: dest.y })
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.targetId).toBeNull()
    expect(p.castRemain).toBe(0)
    expect(p.castSlot).toBe(-1)
    expect(p.castTarget).toBeNull()
    expect(p.vx).toBe(0)
    expect(p.vy).toBe(0)
    expect(dirty).toHaveBeenCalledWith(p.id)
    expect(room.events).toEqual([expect.objectContaining({
      type: 'notice', text: expect.stringContaining(`已到${dest.name}`),
    })])
  })
})
