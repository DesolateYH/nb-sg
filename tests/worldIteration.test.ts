import { describe, expect, it } from 'vitest'
import { runTick } from '../server/loop'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { PATROL_RADIUS, SIM_DT } from '../shared/constants'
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
