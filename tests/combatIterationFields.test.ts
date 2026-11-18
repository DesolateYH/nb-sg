import { describe, expect, it, vi } from 'vitest'
import { resolvePlayerAction, stepFields } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { TICK_DT } from '../shared/constants'
import type { FieldState, PlayerState } from '../shared/types'

function fieldPlayer(room: Room, id = 'archer'): PlayerState {
  const player = newPlayer(id, id, 'youxia', room.map)
  player.level = 25
  player.x = 1200
  player.y = 1200
  room.players.set(player.id, player)
  return player
}

function castField(room: Room, player: PlayerState, kind: FieldState['kind']): FieldState {
  const specKind = kind === 'arrow' ? 'arrow_field' : 'trap_field'
  const slot = CLASSES.youxia.moves.findIndex((move) => move.spec.kind === specKind)
  expect(slot).toBeGreaterThanOrEqual(0)
  resolvePlayerAction(room, player, slot, player.x + 100, player.y)
  const field = [...room.fields.values()].find((value) => value.ownerId === player.id)
  if (!field) throw new Error('合法出招应创建阵法')
  return field
}

function addMob(room: Room, id: string, offset = 0) {
  const mob = newMob({ id, type: 'hongdiao', x: 1300 + offset, y: 1200 })
  mob.x = 1300 + offset
  room.mobs.set(mob.id, mob)
  return mob
}

describe('stepFields 只给命中候选算距离', () => {
  it('范围外的怪不参与 Math.hypot —— 40 只远怪 + 1 只近怪每 tick 只算一次', () => {
    const room = new Room()
    const player = fieldPlayer(room)
    const field = castField(room, player, 'arrow')
    field.x = 4800
    field.y = 4800
    field.cd = 0

    const near = newMob({ id: 'near', type: 'hongdiao', x: 4810, y: 4800 })
    near.x = 4810
    near.y = 4800
    room.mobs.set(near.id, near)
    for (let i = 0; i < 40; i++) {
      const far = newMob({ id: `far-${i}`, type: 'hongdiao', x: 100 + i * 80, y: 100 })
      far.x = 100 + i * 80
      far.y = 100
      room.mobs.set(far.id, far)
    }

    const spy = vi.spyOn(Math, 'hypot')
    stepFields(room)
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mockRestore()
  })
})

describe('战斗迭代：阵法生命周期场景审计', () => {
  it.each([
    ['arrow', 'trap'],
    ['trap', 'arrow'],
  ] as const)('%s 被同一玩家的 %s 替换后不再结算旧效果', (before, after) => {
    const room = new Room()
    const player = fieldPlayer(room)
    const old = castField(room, player, before)
    const current = castField(room, player, after)
    const mob = addMob(room, 'entrant')

    expect(current.id).not.toBe(old.id)
    expect(room.fields.has(old.id)).toBe(false)
    expect([...room.fields.keys()]).toEqual([current.id])
    stepFields(room)

    if (after === 'trap') {
      expect(mob.hp).toBe(mob.maxHp)
      expect(mob.statuses.map((status) => status.id)).toEqual(['xuanyun'])
      expect(room.fields.size).toBe(0)
    } else {
      expect(mob.hp).toBeLessThan(mob.maxHp)
      expect(mob.statuses).toEqual([])
      expect(room.fields.has(current.id)).toBe(true)
    }
  })

  it('替换自己的阵法时保留另一位玩家同位置的阵法', () => {
    const room = new Room()
    const first = fieldPlayer(room, 'first')
    const second = fieldPlayer(room, 'second')
    const old = castField(room, first, 'arrow')
    const other = castField(room, second, 'arrow')

    const current = castField(room, first, 'trap')

    expect(room.fields.has(old.id)).toBe(false)
    expect(room.fields.get(other.id)).toBe(other)
    expect(new Set(room.fields.keys())).toEqual(new Set([current.id, other.id]))
  })

  it('陷阱跳过先出现的死怪，两个活怪同时踩中也只眩晕一个', () => {
    const room = new Room()
    const player = fieldPlayer(room)
    const corpse = addMob(room, 'corpse')
    corpse.dead = true
    corpse.hp = 0
    const first = addMob(room, 'first-live')
    const second = addMob(room, 'second-live')
    castField(room, player, 'trap')

    stepFields(room)
    stepFields(room)

    expect(corpse.statuses).toEqual([])
    expect(first.statuses.map((status) => status.id)).toEqual(['xuanyun'])
    expect(second.statuses).toEqual([])
    expect(first.hp).toBe(first.maxHp)
    expect(second.hp).toBe(second.maxHp)
    expect(room.fields.size).toBe(0)
  })

  it('只有死怪时不消耗陷阱，活怪后来进入仍能触发', () => {
    const room = new Room()
    const player = fieldPlayer(room)
    const corpse = addMob(room, 'corpse')
    corpse.dead = true
    corpse.hp = 0
    const field = castField(room, player, 'trap')

    stepFields(room)
    expect(room.fields.has(field.id)).toBe(true)
    const entrant = addMob(room, 'entrant')
    stepFields(room)

    expect(corpse.statuses).toEqual([])
    expect(entrant.statuses.map((status) => status.id)).toEqual(['xuanyun'])
    expect(room.fields.has(field.id)).toBe(false)
  })

  it('箭阵忽略近处死怪，每次只攻击最近的活怪', () => {
    const room = new Room()
    const player = fieldPlayer(room)
    const corpse = addMob(room, 'corpse')
    corpse.dead = true
    corpse.hp = 0
    const farther = addMob(room, 'farther', 70)
    const nearer = addMob(room, 'nearer', 30)
    castField(room, player, 'arrow')

    stepFields(room)

    expect(nearer.hp).toBeLessThan(nearer.maxHp)
    expect(farther.hp).toBe(farther.maxHp)
    expect(corpse.hp).toBe(0)
    expect(room.events.filter((event) => event.type === 'damage')).toHaveLength(1)
  })

  it('空箭阵保持就绪，目标后来进入时立即攻击且不会在下一tick重复攻击', () => {
    const room = new Room()
    const player = fieldPlayer(room)
    const field = castField(room, player, 'arrow')
    for (let i = 0; i < 10; i++) stepFields(room)
    expect(field.cd).toBe(0)
    const entrant = addMob(room, 'entrant')

    stepFields(room)
    const hp = entrant.hp
    expect(hp).toBeLessThan(entrant.maxHp)
    expect(field.cd).toBe(field.cdMax)
    stepFields(room)

    expect(entrant.hp).toBe(hp)
  })

  it.each(['arrow', 'trap'] as const)('%s 到期的tick先移除，不结算刚进入的目标', (kind) => {
    const room = new Room()
    const player = fieldPlayer(room)
    const field = castField(room, player, kind)
    // 只推进真实出招创建的状态，不重写 duration 或 ttl。
    const limit = Math.ceil(field.ttl / TICK_DT) + 1
    for (let i = 0; i < limit && field.ttl > TICK_DT; i++) stepFields(room)
    expect(room.fields.has(field.id)).toBe(true)
    const entrant = addMob(room, 'last-tick-entrant')

    stepFields(room)

    expect(room.fields.has(field.id)).toBe(false)
    expect(entrant.hp).toBe(entrant.maxHp)
    expect(entrant.statuses).toEqual([])
    expect(room.events.filter((event) => event.type === 'damage')).toHaveLength(0)
  })
})
