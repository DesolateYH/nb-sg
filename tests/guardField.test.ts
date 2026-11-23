import { describe, it, expect } from 'vitest'
import { resolvePlayerAction, stepFields } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { CLASSES } from '../shared/classes'
import { TICK_DT } from '../shared/constants'
import { damageTakenMulOf, tickStatuses } from '../shared/status'
import type { FieldState, PlayerState } from '../shared/types'

function setup() {
  const room = new Room()
  const owner = newPlayer('o', '弓手', 'youxia', room.map)
  owner.level = 10
  owner.x = 1200
  owner.y = 1200
  room.players.set(owner.id, owner)
  const ally = newPlayer('a', '队友', 'jianshi', room.map)
  ally.x = 1240
  ally.y = 1200
  room.players.set(ally.id, ally)
  const far = newPlayer('f', '远处', 'haojie', room.map)
  far.x = 1800
  far.y = 1200
  room.players.set(far.id, far)
  return { room, owner, ally, far }
}

function cast(room: Room, p: PlayerState): void {
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '御箭阵')
  resolvePlayerAction(room, p, slot, p.x + 100, p.y)
}

describe('游侠 10 级御箭阵（官方：阵法降低附近队友受伤）', () => {
  it('招式在 10 级解锁，配置出半径、减伤与存活时间', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '御箭阵')
    expect(m).toBeDefined()
    expect(m!.level).toBe(10)
    expect(m!.spec.kind).toBe('guard_field')
    if (m!.spec.kind !== 'guard_field') return
    expect(m!.spec.radius).toBeGreaterThan(0)
    expect(m!.spec.duration).toBeGreaterThan(0)
    expect(m!.spec.applies.some((a) => a.id === 'xiandun' && (a.mag ?? 1) < 1)).toBe(true)
  })

  it('放下后每 tick 给阵内己方（含施法者）续上减伤，阵外人不受影响', () => {
    const { room, owner, ally, far } = setup()
    cast(room, owner)
    const field = [...room.fields.values()].find((f) => f.ownerId === owner.id)
    expect(field).toBeDefined()
    expect(field!.kind).toBe('guard')
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(damageTakenMulOf(owner.statuses)).toBeLessThan(1)
    expect(damageTakenMulOf(ally.statuses)).toBeLessThan(1)
    expect(damageTakenMulOf(far.statuses)).toBe(1)
  })

  it('阵法到期后不再续盾，状态自然过期', () => {
    const { room, owner, ally } = setup()
    cast(room, owner)
    for (let i = 0; i < 4; i++) stepFields(room)
    const before = damageTakenMulOf(ally.statuses)
    expect(before).toBeLessThan(1)
    const field = [...room.fields.values()][0]
    field.ttl = TICK_DT
    stepFields(room)
    expect(room.fields.size).toBe(0)
    // 阵法没了之后不再续盾；状态本身由常规 tick 递减，这里直接推进它
    for (let i = 0; i < 400; i++) tickStatuses(ally.statuses, TICK_DT)
    expect(damageTakenMulOf(ally.statuses)).toBe(1)
  })

  it('切磋对手不吃阵法减伤，哪怕他站在圈里', () => {
    const { room, owner, far } = setup()
    far.x = owner.x + 40
    far.y = owner.y
    handleDuelRequest(room, owner.id, far.id)
    handleDuelAccept(room, far.id)
    cast(room, owner)
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(damageTakenMulOf(far.statuses)).toBe(1)
  })

  it('与箭阵互斥：放御箭阵会顶掉同一玩家先前的箭阵并给提示', () => {
    const { room, owner } = setup()
    const arrowSlot = CLASSES.youxia.moves.findIndex((m) => m.name === '箭阵')
    resolvePlayerAction(room, owner, arrowSlot, owner.x + 100, owner.y)
    expect([...room.fields.values()].some((f) => f.kind === 'arrow')).toBe(true)
    room.events.length = 0
    cast(room, owner)
    const kinds = [...room.fields.values()].map((f) => f.kind)
    expect(kinds).toEqual(['guard'])
    expect(room.events.some((e) => e.type === 'notice')).toBe(true)
  })
})
