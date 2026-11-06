import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelAccept, handleDuelLeave, handleDuelRequest } from '../server/net'
import { resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import { applyStatus } from '../shared/status'

function duelRoom(ids: string[]): Room {
  const room = new Room()
  for (const [index, id] of ids.entries()) {
    const player = newPlayer(id, id, 'youxia', room.map)
    player.x = 1200 + (index % 2) * 80
    player.y = 1200 + Math.floor(index / 2) * 120
    const client: ClientCtx = {
      id, token: id, send: () => {}, sendRaw: () => {},
      inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
      inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
    }
    room.addPlayer(player, client)
  }
  return room
}

function shoot(room: Room, fromId: string, targetId: string): string {
  const player = room.players.get(fromId)!
  player.targetId = targetId
  const before = room.projectiles.size
  resolvePlayerAction(room, player, -1)
  expect(room.projectiles.size).toBe(before + 1)
  return [...room.projectiles.keys()].at(-1)!
}

describe('切磋结束时清理在途弹丸', () => {
  it('上一场射出的箭不会在重新邀战后击中同一对手', () => {
    const room = duelRoom(['a', 'b'])
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    shoot(room, 'a', 'b')

    handleDuelLeave(room, 'a')
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    expect(room.duelOf('a')?.foeId).toBe('b')
    const hp = room.players.get('b')!.hp
    for (let tick = 0; tick < 20; tick++) stepProjectiles(room)

    expect(room.players.get('b')!.hp).toBe(hp)
  })

  it('清理双方对射的箭，保留打怪与另一场切磋的弹丸', () => {
    const room = duelRoom(['a', 'b', 'c', 'd'])
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    handleDuelRequest(room, 'c', 'd')
    handleDuelAccept(room, 'd')
    const aArrow = shoot(room, 'a', 'b')
    const bArrow = shoot(room, 'b', 'a')
    const otherArrow = shoot(room, 'c', 'd')
    spawnAllMobs(room)
    const mob = [...room.mobs.values()][0]
    const mobArrow = shoot(room, 'a', mob.id)

    handleDuelLeave(room, 'b')

    expect(room.projectiles.has(aArrow)).toBe(false)
    expect(room.projectiles.has(bArrow)).toBe(false)
    expect([...room.projectiles.keys()]).toEqual([otherArrow, mobArrow])
    expect(room.duelOf('c')?.foeId).toBe('d')
    expect(room.endDuel('a')).toEqual([])
    expect([...room.projectiles.keys()]).toEqual([otherArrow, mobArrow])
  })

  it('对手离线同样撤下双方在途箭，并保留原有还血和状态清理规则', () => {
    const room = duelRoom(['a', 'b'])
    const a = room.players.get('a')!
    const b = room.players.get('b')!
    a.hp = 60
    b.hp = 70
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    shoot(room, 'a', 'b')
    shoot(room, 'b', 'a')
    a.hp = 10
    b.hp = 20
    applyStatus(a.statuses, 'zhongdu', 10)
    applyStatus(a.statuses, 'jiying', 10)

    room.removePlayer('b')

    expect(room.projectiles.size).toBe(0)
    expect(room.duels.size).toBe(0)
    expect(a.hp).toBe(60)
    expect(b.hp).toBe(70)
    expect(a.statuses.map((status) => status.id)).toEqual(['jiying'])
    expect(room.players.has('b')).toBe(false)
  })
})
