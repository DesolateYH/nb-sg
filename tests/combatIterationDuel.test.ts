import { describe, expect, it } from 'vitest'
import { regenAll, resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { CLASSES, maxHpFor } from '../shared/classes'
import { OUT_OF_COMBAT_S, REGEN_INTERVAL_S, TICK_DT } from '../shared/constants'
import type { ClassId } from '../shared/types'

function setup(cls: ClassId = 'jianshi', level = 1) {
  const room = new Room()
  const attacker = newPlayer('attacker', '攻击者', cls, room.map)
  attacker.level = level
  attacker.maxHp = maxHpFor(cls, level)
  attacker.hp = Math.floor(attacker.maxHp / 2)
  attacker.x = 1200
  attacker.y = 1200
  const foe = newPlayer('foe', '应战者', 'haojie', room.map)
  // 按实际等级派生生命，保证高等级群攻不会结束切磋、掩盖回血断言。
  foe.level = 60
  foe.maxHp = maxHpFor(foe.cls, foe.level)
  foe.hp = foe.maxHp
  foe.x = 1240
  foe.y = 1200
  room.players.set(attacker.id, attacker)
  room.players.set(foe.id, foe)
  handleDuelRequest(room, attacker.id, foe.id)
  handleDuelAccept(room, foe.id)
  expect(room.duelOf(attacker.id)?.foeId).toBe(foe.id)
  attacker.targetId = foe.id
  return { room, attacker, foe }
}

function advanceRegen(room: Room): void {
  for (let i = 0; i <= Math.ceil(REGEN_INTERVAL_S / TICK_DT); i++) regenAll(room)
}

describe('战斗迭代：切磋输出方的战斗计时', () => {
  it('近战命中后攻击方也进入战斗，单方面输出不能继续脱战回血', () => {
    const { room, attacker, foe } = setup()
    const hp = attacker.hp

    resolvePlayerAction(room, attacker, -1)

    expect(foe.hp).toBeLessThan(foe.maxHp)
    expect(foe.combat).toBe(OUT_OF_COMBAT_S)
    advanceRegen(room)
    expect(attacker.hp).toBe(hp)
    expect(attacker.combat).toBeGreaterThan(0)
  })

  it('远程只在实际命中时让攻击方进入战斗，发射本身不刷新计时', () => {
    const { room, attacker, foe } = setup('youxia')
    foe.x = 1400
    const hp = attacker.hp

    resolvePlayerAction(room, attacker, -1)
    expect(attacker.combat).toBe(0)
    expect(room.projectiles.size).toBe(1)
    for (let i = 0; i < 100 && room.projectiles.size > 0; i++) stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(foe.hp).toBeLessThan(foe.maxHp)
    advanceRegen(room)
    expect(attacker.hp).toBe(hp)
    expect(attacker.combat).toBeGreaterThan(0)
  })

  it.each([
    ['jianshi', 'self_aoe'],
    ['yinyangshi', 'ground_aoe'],
    ['huanling', 'line_aoe'],
  ] as const)('%s 的 %s 命中切磋对手也让输出方进入战斗', (cls, kind) => {
    const slot = CLASSES[cls].moves.findIndex((move) => move.spec.kind === kind)
    expect(slot).toBeGreaterThanOrEqual(0)
    const move = CLASSES[cls].moves[slot]
    const { room, attacker, foe } = setup(cls, move.level)

    resolvePlayerAction(room, attacker, slot, foe.x, foe.y)

    expect(foe.hp).toBeLessThan(foe.maxHp)
    expect(attacker.combat).toBe(OUT_OF_COMBAT_S)
    expect(foe.combat).toBe(OUT_OF_COMBAT_S)
  })

  it('未命中时不刷新攻击方战斗计时，仍按原规则脱战回血', () => {
    const { room, attacker, foe } = setup()
    foe.x += 500
    const hp = attacker.hp

    resolvePlayerAction(room, attacker, -1)

    expect(foe.hp).toBe(foe.maxHp)
    expect(attacker.combat).toBe(0)
    advanceRegen(room)
    expect(attacker.hp).toBeGreaterThan(hp)
  })
})
