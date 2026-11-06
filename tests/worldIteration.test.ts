import { describe, expect, it } from 'vitest'
import { runTick } from '../server/loop'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { PATROL_RADIUS } from '../shared/constants'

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
