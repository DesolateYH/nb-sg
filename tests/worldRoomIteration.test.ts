import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { tickDuels } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { buildSelf, runTick } from '../server/loop'
import { addItem, countOf } from '../server/inventory'
import { resolvePlayerAction } from '../server/combatResolve'
import { newMob } from '../server/spawner'
import {
  DROP_TTL_S, INVENTORY_SLOTS, MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC, PICKUP_RANGE, TICK_DT,
} from '../shared/constants'
import type { ItemId, PlayerState } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function duelRoom() {
  const room = new Room()
  const a = newPlayer('a', '甲', 'jianshi', room.map)
  const b = newPlayer('b', '乙', 'haojie', room.map)
  a.x = 1200; a.y = 1200
  b.x = 1240; b.y = 1200
  room.addPlayer(a, ctx('a'))
  room.addPlayer(b, ctx('b'))
  handleDuelRequest(room, 'a', 'b')
  handleDuelAccept(room, 'b')
  return { room, a, b }
}

describe('切磋收场与死亡', () => {
  it('被打死的人不因为收场把血还原 —— 死人该保持 0 血直到复活', () => {
    const { room, b } = duelRoom()
    const hp0 = b.hp
    expect(room.duelOf('a')).not.toBeNull()
    // 切磋里被怪打死：血归零、进入复活倒计时
    b.hp = 0
    b.dead = true
    b.respawn = 3

    tickDuels(room)

    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(b.dead).toBe(true)
    expect(b.hp).toBe(0)
    expect(hp0).toBeGreaterThan(0)
  })
})

const FILLERS: ItemId[] = [
  'jinchuangyao', 'xiaoducang', 'qingshedan', 'dongwupi',
  'diaopi', 'huichengfu', 'mj_bawangfu', 'mj_kuangyanyong',
]

describe('自动拾取遇到背包满', () => {
  function pickupRoom() {
    const room = new Room()
    const owner = newPlayer('owner', '甲', 'jianshi', room.map)
    const mate = newPlayer('mate', '乙', 'haojie', room.map)
    owner.x = 1200; owner.y = 1200
    mate.x = 1230; mate.y = 1200
    room.addPlayer(owner, ctx('owner'))
    room.addPlayer(mate, ctx('mate'))
    expect(room.joinParty('owner', 'mate')).toBe(true)
    return { room, owner, mate }
  }

  function ownedDrop(room: Room, at: PlayerState, itemId: ItemId): string {
    const id = room.nextDropId()
    room.drops.set(id, {
      id, itemId, count: 1, x: at.x, y: at.y, ttl: DROP_TTL_S, ownerId: 'owner',
    })
    return id
  }

  it('最近的队友背包满时轮到下一个有空间的队友，而不是让东西烂在地上', () => {
    const { room, owner, mate } = pickupRoom()
    for (const id of FILLERS) expect(addItem(owner, id, 1)).toBe(true)
    expect(owner.inventory).toHaveLength(INVENTORY_SLOTS)
    const dropId = ownedDrop(room, owner, 'mj_zhenyuanruti')

    runTick(room)

    expect(room.drops.has(dropId)).toBe(false)
    expect(countOf(mate, 'mj_zhenyuanruti')).toBe(1)
    expect(countOf(owner, 'mj_zhenyuanruti')).toBe(0)
  })

  it('最近的队友有空间时仍由他拿 —— 修复不能把东西让给更远的队友', () => {
    const { room, owner, mate } = pickupRoom()
    const dropId = ownedDrop(room, owner, 'mj_zhenyuanruti')

    runTick(room)

    expect(room.drops.has(dropId)).toBe(false)
    expect(countOf(owner, 'mj_zhenyuanruti')).toBe(1)
    expect(countOf(mate, 'mj_zhenyuanruti')).toBe(0)
  })

  it('所有队友都满时东西留在地上，不凭空消失', () => {
    const { room, owner, mate } = pickupRoom()
    for (const id of FILLERS) {
      expect(addItem(owner, id, 1)).toBe(true)
      expect(addItem(mate, id, 1)).toBe(true)
    }
    const dropId = ownedDrop(room, owner, 'mj_zhenyuanruti')
    // 两个人都站在掉落物上，距离相同
    mate.x = owner.x; mate.y = owner.y

    runTick(room)

    expect(room.drops.has(dropId)).toBe(true)
    expect(countOf(owner, 'mj_zhenyuanruti')).toBe(0)
    expect(countOf(mate, 'mj_zhenyuanruti')).toBe(0)
  })
})

describe('断线玩家留下的阵法与弹丸', () => {
  function archerRoom() {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    p.x = 1200; p.y = 1200
    room.addPlayer(p, ctx('p'))
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 1300, y: 1200 })
    m.x = 1300; m.y = 1200
    room.mobs.set('m', m)
    return { room, p, m }
  }

  it('阵法跟着主人一起走 —— 留着的话它会继续替一个不存在的人打怪', () => {
    const { room, p, m } = archerRoom()
    resolvePlayerAction(room, p, 0, m.x, m.y) // 箭阵（游侠 1 号招）
    expect(room.fields.size).toBe(1)

    const before = m.hp
    runTick(room)
    expect(m.hp).toBeLessThan(before) // 先证明这座阵法真的会打
    const after = m.hp

    room.removePlayer('p')
    expect(room.fields.size).toBe(0)

    runTick(room)
    expect(m.hp).toBe(after) // 阵法没了，不再继续打
  })

  it('在途弹丸一起收走 —— 它的伤害归属已经没有人可记了', () => {
    const { room, p, m } = archerRoom()
    m.x = 2000; m.y = 1200 // 超出弹丸射程，保证还在飞
    p.targetId = 'm'
    resolvePlayerAction(room, p, -1)
    expect(room.projectiles.size).toBe(1)

    room.removePlayer('p')

    expect(room.projectiles.size).toBe(0)
  })
})

describe('buildSelf 的快照字段不与活跃状态共享引用', () => {
  it('背包 / 装备 / 悬赏 / 踏勘 / 战绩都是拷贝，改快照不会改到房间里的真人', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    p.inventory.push({ itemId: 'jinchuangyao', count: 1 })
    p.equipped.weapon = 'tiejian'
    p.bounty = { id: 'zhuyeqing', killed: 1 }
    p.visited.push('xigu1')
    p.stats.kills = 7
    room.addPlayer(p, ctx('p1'))

    const self = buildSelf(room, 'p1')

    // 值仍然一致 —— 拷的不是内容
    expect(self.inventory).toEqual(p.inventory)
    expect(self.equipped).toEqual(p.equipped)
    expect(self.bounty).toEqual(p.bounty)
    expect(self.visited).toEqual(p.visited)
    expect(self.stats).toEqual(p.stats)

    // 但不是同一批对象：快照是快照，房间状态是房间状态
    expect(self.inventory).not.toBe(p.inventory)
    expect(self.equipped).not.toBe(p.equipped)
    expect(self.bounty).not.toBe(p.bounty)
    expect(self.visited).not.toBe(p.visited)
    expect(self.stats).not.toBe(p.stats)

    self.inventory.push({ itemId: 'wuzhu', count: 1 })
    self.equipped.armor = 'bujia'
    self.bounty!.killed = 99
    self.visited.push('guji1')
    self.stats.kills = 100

    expect(p.inventory).toHaveLength(1)
    expect(p.equipped.armor).toBeNull()
    expect(p.bounty!.killed).toBe(1)
    expect(p.visited).toEqual(['cun', 'xigu1'])
    expect(p.stats.kills).toBe(7)
  })
})

describe('场景回归审计（未改产品代码）', () => {
  it('自动拾取在距离并列时取 id 字典序小的那个 —— 与 Map 插入顺序无关', () => {
    const room = new Room()
    const owner = newPlayer('zzz', '甲', 'jianshi', room.map)
    const first = newPlayer('bbb', '乙', 'haojie', room.map)
    const second = newPlayer('aaa', '丙', 'haojie', room.map)
    owner.x = 2000; owner.y = 1200
    first.x = 1170; first.y = 1200
    second.x = 1230; second.y = 1200
    room.addPlayer(owner, ctx('zzz'))
    room.addPlayer(first, ctx('bbb'))
    room.addPlayer(second, ctx('aaa'))
    expect(room.joinParty('zzz', 'bbb')).toBe(true)
    expect(room.joinParty('zzz', 'aaa')).toBe(true)
    const id = room.nextDropId()
    room.drops.set(id, {
      id, itemId: 'mj_zhenyuanruti', count: 1,
      x: 1200, y: 1200, ttl: DROP_TTL_S, ownerId: 'zzz',
    })

    runTick(room)

    expect(room.drops.has(id)).toBe(false)
    expect(countOf(second, 'mj_zhenyuanruti')).toBe(1)
    expect(countOf(first, 'mj_zhenyuanruti')).toBe(0)
  })

  it('自动拾取的距离边界含进来：正好 PICKUP_RANGE 也算够得着', () => {
    const room = new Room()
    const owner = newPlayer('owner', '甲', 'jianshi', room.map)
    owner.x = 1200; owner.y = 1200
    room.addPlayer(owner, ctx('owner'))
    const id = room.nextDropId()
    room.drops.set(id, {
      id, itemId: 'mj_zhenyuanruti', count: 1,
      x: 1200 + PICKUP_RANGE, y: 1200, ttl: DROP_TTL_S, ownerId: 'owner',
    })

    runTick(room)

    expect(room.drops.has(id)).toBe(false)
    expect(countOf(owner, 'mj_zhenyuanruti')).toBe(1)
  })

  it('输入配额每 tick 回充后封顶在 MAX —— 别让一次坏读数把配额顶穿', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    const c = ctx('p1')
    c.inputBudget = 500
    c.cmdBudget = 500
    c.chatCooldown = TICK_DT / 2
    room.addPlayer(p, c)

    runTick(room)

    expect(c.inputBudget).toBe(MAX_INPUTS_PER_SEC)
    expect(c.cmdBudget).toBe(MAX_CMDS_PER_SEC)
    expect(c.chatCooldown).toBe(0)
  })

  it('runTick 里锁定切磋对手能直接自动打到他 —— 目标解析走的是真实循环', () => {
    const { room, a, b } = duelRoom()
    a.targetId = 'b'
    const before = b.hp

    runTick(room)

    expect(b.hp).toBeLessThan(before)
    expect(room.duelOf('a')).not.toBeNull()
  })
})
