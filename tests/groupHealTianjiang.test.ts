import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { CLASSES } from '../shared/classes'
import { applyStatus, healTakenMulOf } from '../shared/status'
import type { PlayerState } from '../shared/types'

function setup() {
  const room = new Room()
  const caster = newPlayer('c', '甲', 'xianshushi', room.map)
  caster.level = 40
  caster.x = 1200
  caster.y = 1200
  room.players.set(caster.id, caster)
  const mk = (id: string, dx: number, hp = 10) => {
    const p = newPlayer(id, id, 'jianshi', room.map)
    p.x = caster.x + dx
    p.y = caster.y
    p.hp = hp
    room.players.set(p.id, p)
    return p
  }
  const near = mk('n', 60)
  const far = mk('f', 1000)
  return { room, caster, near, far, mk }
}

function cast(room: Room, caster: PlayerState): void {
  const slot = CLASSES.xianshushi.moves.findIndex((m) => m.name === '天降甘霖')
  resolvePlayerAction(room, caster, slot)
}

describe('仙术士 40 级天降甘霖（官方：范围 420 己方多人，回复力 280）', () => {
  it('招式在 40 级解锁，半径 420×0.8、回复 280÷K', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '天降甘霖')
    expect(m).toBeDefined()
    expect(m!.level).toBe(40)
    expect(m!.official).toMatchObject({ level: 40, range: 420 })
    expect(m!.spec.kind).toBe('ally_area')
    if (m!.spec.kind !== 'ally_area') return
    expect(m!.spec.radius).toBe(336)
    expect(m!.spec.heal).toBe(70)
  })

  it('范围内所有己方都回血，包括施法者自己；范围外不吃', () => {
    const { room, caster, near, far } = setup()
    caster.hp = 10
    cast(room, caster)
    expect(caster.hp).toBe(80)
    expect(near.hp).toBe(80)
    expect(far.hp).toBe(10)
  })

  it('每个人各自算重伤：满层的人只回 0.512 倍', () => {
    const { room, caster, near } = setup()
    caster.hp = 10
    for (let i = 0; i < 3; i++) applyStatus(near.statuses, 'zhongshang', 9, 0.8)
    expect(healTakenMulOf(near.statuses)).toBeCloseTo(0.512)
    cast(room, caster)
    expect(caster.hp).toBe(80)
    expect(near.hp).toBe(10 + Math.round(70 * 0.512))
  })

  it('切磋对手是敌人不是己方，隔着范围也不给他回血', () => {
    const { room, caster, mk } = setup()
    const foe = mk('foe', 60)
    handleDuelRequest(room, caster.id, foe.id)
    handleDuelAccept(room, foe.id)
    cast(room, caster)
    expect(foe.hp).toBe(10)
  })

  it('满血的人发了 heal 事件也是 0，不刷空飘字', () => {
    const { room, caster, near } = setup()
    near.hp = near.maxHp
    caster.hp = 10
    cast(room, caster)
    const heals = room.events.filter((e) => e.type === 'heal')
    expect(heals.some((e) => (e as { targetId: string }).targetId === 'c')).toBe(true)
    expect(heals.some((e) => (e as { targetId: string }).targetId === 'n')).toBe(false)
  })
})
