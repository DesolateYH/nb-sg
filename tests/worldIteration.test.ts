import { describe, expect, it } from 'vitest'
import { buildWorld, runTick } from '../server/loop'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob, spawnAllMobs } from '../server/spawner'
import { PATROL_RADIUS, SIM_DT, TICK_DT } from '../shared/constants'
import { GATHER_NODES } from '../shared/gather'
import type { GameEvent, ServerMsg } from '../shared/protocol'
import { STATUSES } from '../shared/status'

function client(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

describe('世界循环的目标生命周期', () => {
  it('怪物在子步击杀当前目标后，剩余子步重新追击活着的玩家', () => {
    const room = new Room()
    const first = newPlayer('first', '甲', 'jianshi', room.map)
    const second = newPlayer('second', '乙', 'jianshi', room.map)
    first.hp = 1
    second.x += 100
    room.addPlayer(first, client(first.id))
    room.addPlayer(second, client(second.id))
    const mob = newMob({ id: 'mob', type: 'zhuyeqing', x: first.x, y: first.y })
    mob.x = first.x
    room.mobs.set(mob.id, mob)
    const beforeX = mob.x

    runTick(room)

    expect(first.dead).toBe(true)
    expect(second.dead).toBe(false)
    expect(mob.x).toBeGreaterThan(beforeX)
    expect(mob.anim).toBe('run')
  })

  it('怪物在子步击杀最后一个活人后，剩余子步恢复巡逻', () => {
    const room = new Room()
    const player = newPlayer('only', '甲', 'jianshi', room.map)
    player.hp = 1
    player.x += PATROL_RADIUS
    room.addPlayer(player, client(player.id))
    const mob = newMob({
      id: 'mob', type: 'zhuyeqing', x: room.map.spawnX, y: room.map.spawnY,
    })
    room.mobs.set(mob.id, mob)
    const beforeY = mob.y

    runTick(room)

    expect(player.dead).toBe(true)
    expect(mob.patrolPhase).toBeGreaterThan(0)
    expect(mob.y).toBeGreaterThan(beforeY)
    expect(mob.anim).toBe('run')
  })
})

describe('世界循环的复活状态边界', () => {
  it('玩家复活的子步不结算死亡期间生成的旧中毒跳伤', () => {
    const room = new Room()
    const player = newPlayer('player', '甲', 'jianshi', room.map)
    player.dead = true
    player.hp = 0
    player.respawn = SIM_DT / 2
    player.statuses.push({
      id: 'zhongdu', remain: 1, mag: 3, stacks: 1,
      acc: STATUSES.zhongdu.interval! - SIM_DT / 2,
    })
    room.addPlayer(player, client(player.id))

    runTick(room)

    expect(player.dead).toBe(false)
    expect(player.statuses).toEqual([])
    expect(player.hp).toBe(player.maxHp)
  })

  it('怪物复活的子步不把旧追魂跳伤结算到新生命', () => {
    const room = new Room()
    const mob = newMob({ id: 'mob', type: 'zhuyeqing', x: room.map.spawnX, y: room.map.spawnY })
    mob.dead = true
    mob.hp = 0
    mob.respawn = SIM_DT / 2
    mob.lastHitBy = 'previous-attacker'
    mob.statuses.push({
      id: 'zhuihun', remain: 1, mag: 5, stacks: 1,
      acc: STATUSES.zhuihun.interval! - SIM_DT / 2,
    })
    room.mobs.set(mob.id, mob)

    runTick(room)

    expect(mob.dead).toBe(false)
    expect(mob.statuses).toEqual([])
    expect(mob.lastHitBy).toBeNull()
    expect(mob.hp).toBe(mob.maxHp)
    expect(room.drops.size).toBe(0)
  })

  it.each([
    { id: 'zhongdu' as const, delta: -3 },
    { id: 'zaisheng' as const, delta: 3 },
  ])('活着的玩家继续结算 $id 的状态跳', ({ id, delta }) => {
    const room = new Room()
    const player = newPlayer('player', '甲', 'jianshi', room.map)
    player.hp -= 20
    const beforeHp = player.hp
    player.statuses.push({
      id, remain: 1, mag: 3, stacks: 1,
      acc: STATUSES[id].interval! - SIM_DT / 2,
    })
    room.addPlayer(player, client(player.id))

    runTick(room)

    expect(player.dead).toBe(false)
    expect(player.hp).toBe(beforeHp + delta)
  })

  it('活着的怪物继续结算追魂跳伤', () => {
    const room = new Room()
    const mob = newMob({ id: 'mob', type: 'zhuyeqing', x: room.map.spawnX, y: room.map.spawnY })
    const beforeHp = mob.hp
    mob.statuses.push({
      id: 'zhuihun', remain: 1, mag: 5, stacks: 1,
      acc: STATUSES.zhuihun.interval! - SIM_DT / 2,
    })
    room.mobs.set(mob.id, mob)

    runTick(room)

    expect(mob.dead).toBe(false)
    expect(mob.hp).toBe(beforeHp - 5)
  })

  it('活体玩家先被中毒杀死后，同子步生成的攻击不能伤害怪物', () => {
    const room = new Room()
    const player = newPlayer('player', '甲', 'jianshi', room.map)
    const mob = newMob({ id: 'mob', type: 'zhuyeqing', x: player.x, y: player.y })
    mob.x = player.x + 40
    player.hp = 1
    player.targetId = mob.id
    player.statuses.push({
      id: 'zhongdu', remain: 1, mag: 3, stacks: 1,
      acc: STATUSES.zhongdu.interval! - SIM_DT / 2,
    })
    room.addPlayer(player, client(player.id))
    room.mobs.set(mob.id, mob)

    runTick(room)

    expect(player.dead).toBe(true)
    expect(player.stats.deaths).toBe(1)
    expect(mob.hp).toBe(mob.maxHp)
  })
})

describe('没有新输入时的世界推进', () => {
  it('一次移动命令消费后继续走到目的地，快照不虚增输入确认序号', () => {
    const room = new Room()
    const player = newPlayer('player', '甲', 'jianshi', room.map)
    const connection = client(player.id)
    const snapshots: Extract<ServerMsg, { t: 'snapshot' }>[] = []
    connection.send = (message) => {
      if (message.t === 'snapshot') snapshots.push(message)
    }
    const destination = { x: player.x + 200, y: player.y }
    connection.inputQueue.push({ seq: 7, cmd: { type: 'moveTo', ...destination } })
    room.addPlayer(player, connection)

    runTick(room)
    const afterFirstTick = player.x
    expect(connection.inputQueue).toEqual([])
    expect(player.moveTarget).toEqual(destination)

    runTick(room)
    expect(player.x).toBeGreaterThan(afterFirstTick)
    for (let i = 0; player.moveTarget && i < 100; i++) runTick(room)

    expect(player.moveTarget).toBeNull()
    expect(player.x).toBeCloseTo(destination.x, 6)
    expect(player.y).toBeCloseTo(destination.y, 6)
    expect(connection.lastAckSeq).toBe(7)
    expect(snapshots.length).toBeGreaterThan(1)
    expect(snapshots.every((snapshot) => snapshot.ackSeq === 7)).toBe(true)
  })

  it('空房间继续递减掉落寿命，并在到期的 tick 从世界快照移除', () => {
    const room = new Room()
    for (const [id, ttl] of [['due', TICK_DT], ['later', TICK_DT * 2]] as const) {
      room.drops.set(id, {
        id, ttl, itemId: 'wuzhu', count: 7,
        x: room.map.spawnX, y: room.map.spawnY, ownerId: null,
      })
    }

    runTick(room)

    expect(room.players.size).toBe(0)
    expect(room.clients.size).toBe(0)
    expect(room.drops.has('due')).toBe(false)
    expect(room.drops.get('later')!.ttl).toBeCloseTo(TICK_DT, 10)
    expect(buildWorld(room).drops.map((drop) => drop.id)).toEqual(['later'])

    runTick(room)

    expect(room.tick).toBe(2)
    expect(buildWorld(room).drops).toEqual([])
  })

  it('空房间的采集冷却仍然推进，到期节点从冷却快照中移除', () => {
    const room = new Room()
    const [due, later] = GATHER_NODES
    room.gatherCd.set(due.id, TICK_DT)
    room.gatherCd.set(later.id, TICK_DT * 2)

    runTick(room)

    expect(room.gatherCd.has(due.id)).toBe(false)
    expect(room.gatherCd.get(later.id)).toBeCloseTo(TICK_DT, 10)
    expect(buildWorld(room).gathered).toEqual([later.id])

    runTick(room)

    expect(room.gatherCd.size).toBe(0)
    expect(buildWorld(room).gathered).toEqual([])
  })

  it('刷怪初始化后的空房间继续复活怪物，并运行复活后的剩余子步', () => {
    const room = new Room()
    spawnAllMobs(room)
    const count = room.mobs.size
    const mob = room.mobs.values().next().value!
    mob.dead = true
    mob.hp = 0
    mob.respawn = TICK_DT + SIM_DT / 2

    runTick(room)

    expect(mob.dead).toBe(true)
    expect(mob.respawn).toBeGreaterThan(0)
    expect(mob.respawn).toBeLessThan(SIM_DT)

    runTick(room)

    expect(room.players.size).toBe(0)
    expect(room.clients.size).toBe(0)
    expect(room.mobs.size).toBe(count)
    expect(room.mobs.get(mob.id)).toBe(mob)
    expect(mob.dead).toBe(false)
    expect(mob.hp).toBe(mob.maxHp)
    expect(mob.respawn).toBe(0)
    expect(mob.patrolPhase).toBeGreaterThan(0)
  })

  it.each([
    { state: '本 tick 到期', ttl: TICK_DT, amount: 0, pickups: 0 },
    { state: '本 tick 未到期', ttl: TICK_DT * 2, amount: 7, pickups: 1 },
  ])('无输入时$state的有主掉落按寿命决定能否自动拾取', ({ ttl, amount, pickups }) => {
    const room = new Room()
    const player = newPlayer('player', '甲', 'jianshi', room.map)
    const connection = client(player.id)
    const events: GameEvent[] = []
    connection.sendRaw = (json) => {
      const message = JSON.parse(json) as ServerMsg
      if (message.t === 'events') events.push(...message.evs)
    }
    room.addPlayer(player, connection)
    room.drops.set('owned', {
      id: 'owned', ttl, itemId: 'wuzhu', count: 7,
      x: player.x, y: player.y, ownerId: player.id,
    })

    runTick(room)
    runTick(room)

    expect(room.drops.size).toBe(0)
    expect(player.wuzhu).toBe(amount)
    expect(events.filter((event) => event.type === 'pickup')).toHaveLength(pickups)
    expect(connection.lastAckSeq).toBe(-1)
  })
})
