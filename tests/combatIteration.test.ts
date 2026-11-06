import { describe, expect, it } from 'vitest'
import { resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'

function projectileFight() {
  const room = new Room()
  const player = newPlayer('archer', '弓手', 'youxia', room.map)
  player.x = 1200
  player.y = 1200
  room.players.set(player.id, player)
  const target = newMob({ id: 'locked-mob', type: 'hongdiao', x: 1400, y: 1200 })
  target.x = 1400
  const blocker = newMob({ id: 'blocking-mob', type: 'hongdiao', x: 1260, y: 1200 })
  blocker.x = 1260
  // 先插入挡路者，防止测试依赖目标恰好先被遍历。
  room.mobs.set(blocker.id, blocker)
  room.mobs.set(target.id, target)
  player.targetId = target.id
  return { room, player, target, blocker }
}

function finishProjectiles(room: Room): void {
  for (let i = 0; i < 100 && room.projectiles.size > 0; i++) stepProjectiles(room)
  expect(room.projectiles.size).toBe(0)
}

describe('战斗迭代：追踪弹命中锁定对象', () => {
  it('普攻锁定怪物后，另一只挡路怪不能截走命中', () => {
    const { room, player, target, blocker } = projectileFight()
    resolvePlayerAction(room, player, -1)
    expect(room.projectiles.size).toBe(1)

    finishProjectiles(room)

    expect(blocker.hp).toBe(blocker.maxHp)
    expect(target.hp).toBeLessThan(target.maxHp)
    expect(target.lastHitBy).toBe(player.id)
  })

  it('普攻锁定切磋对手后，挡路怪不能截走命中', () => {
    const { room, player, blocker } = projectileFight()
    room.mobs.delete('locked-mob')
    const foe = newPlayer('foe', '对手', 'haojie', room.map)
    foe.x = 1400
    foe.y = 1200
    room.players.set(foe.id, foe)
    handleDuelRequest(room, player.id, foe.id)
    handleDuelAccept(room, foe.id)
    expect(room.duelOf(player.id)?.foeId).toBe(foe.id)
    player.targetId = foe.id
    const hp = foe.hp

    resolvePlayerAction(room, player, -1)
    finishProjectiles(room)

    expect(blocker.hp).toBe(blocker.maxHp)
    expect(foe.hp).toBeLessThan(hp)
  })

  it('锁定怪死亡后，旧弹丸不能改打后来开始切磋的对手', () => {
    const { room, player, target } = projectileFight()
    room.mobs.delete('blocking-mob')
    resolvePlayerAction(room, player, -1)
    target.dead = true
    target.hp = 0
    const foe = newPlayer('later-foe', '后来应战者', 'haojie', room.map)
    foe.x = 1260
    foe.y = 1200
    room.players.set(foe.id, foe)
    handleDuelRequest(room, player.id, foe.id)
    handleDuelAccept(room, foe.id)
    const hp = foe.hp

    finishProjectiles(room)

    expect(foe.hp).toBe(hp)
    expect(room.events.filter((event) => event.type === 'damage')).toEqual([])
  })
})
