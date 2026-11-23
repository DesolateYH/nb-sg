import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { CLASSES } from '../shared/classes'
import { applyStatus } from '../shared/status'
import type { PlayerState } from '../shared/types'

interface Fixture {
  room: Room
  caster: PlayerState
  ally: PlayerState
  dueler: PlayerState
  foe: PlayerState
}

/** casterDuel=true：施法者与 foe 切磋；false：dueler 与 foe 切磋，施法者在场外 */
function setup(casterDuel: boolean): Fixture {
  const room = new Room()
  const caster = newPlayer('c', '施法者', 'xianshushi', room.map)
  caster.level = 40
  caster.x = 1200
  caster.y = 1200
  caster.hp = 10
  room.players.set(caster.id, caster)
  const ally = newPlayer('a', '路人', 'jianshi', room.map)
  ally.x = 1240
  ally.y = 1200
  ally.hp = 20
  room.players.set(ally.id, ally)
  const dueler = newPlayer('d', '切磋者', 'haojie', room.map)
  dueler.x = 1260
  dueler.y = 1200
  dueler.hp = 20
  room.players.set(dueler.id, dueler)
  const foe = newPlayer('f', '对手', 'youxia', room.map)
  foe.x = 1280
  foe.y = 1200
  foe.hp = 20
  room.players.set(foe.id, foe)
  if (casterDuel) {
    handleDuelRequest(room, caster.id, foe.id)
    handleDuelAccept(room, foe.id)
  } else {
    handleDuelRequest(room, dueler.id, foe.id)
    handleDuelAccept(room, foe.id)
  }
  return { room, caster, ally, dueler, foe }
}

function cast(room: Room, caster: PlayerState, name: string): void {
  const slot = CLASSES[caster.cls].moves.findIndex((m) => m.name === name)
  resolvePlayerAction(room, caster, slot)
}

const AREA_SKILLS = ['玄冰护盾', '天降甘霖', '太极清灵术'] as const

describe('范围友方支援统一遵守切磋隔离', () => {
  it.each(AREA_SKILLS)('%s：施法者在切磋中只影响自己', (name) => {
    const { room, caster, ally, dueler, foe } = setup(true)
    for (const p of [caster, ally, foe]) applyStatus(p.statuses, 'zhongdu', 9, 3)
    const duelerHp = dueler.hp
    cast(room, caster, name)
    // 施法者本人的中毒可能被太极清灵术清掉；其他人一律原样
    expect(ally.statuses.map((s) => s.id)).toEqual(['zhongdu'])
    expect(dueler.statuses.map((s) => s.id)).toEqual([])
    expect(dueler.hp).toBe(duelerHp)
    expect(foe.statuses.map((s) => s.id)).toEqual(['zhongdu'])
  })

  it.each(AREA_SKILLS)('%s：场外人不能支援正在切磋的队友', (name) => {
    const { room, caster, ally, dueler, foe } = setup(false)
    applyStatus(dueler.statuses, 'zhongdu', 9, 3)
    applyStatus(ally.statuses, 'zhongdu', 9, 3)
    const duelerHp = dueler.hp
    cast(room, caster, name)
    expect(dueler.statuses.map((s) => s.id)).toEqual(['zhongdu'])
    expect(dueler.hp).toBe(duelerHp)
    expect(foe.statuses.map((s) => s.id)).toEqual([])
  })

  it('切磋隔离之外，普通队友仍能吃到群体治疗与护盾', () => {
    const { room, caster, ally } = setup(false)
    caster.hp = 10
    ally.hp = 20
    cast(room, caster, '天降甘霖')
    expect(caster.hp).toBe(80)
    expect(ally.hp).toBe(90)
    cast(room, caster, '玄冰护盾')
    expect(room.players.get('a')!.statuses.some((s) => s.id === 'xiandun')).toBe(true)
  })
})
