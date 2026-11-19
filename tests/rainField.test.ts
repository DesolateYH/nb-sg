import { describe, it, expect } from 'vitest'
import { resolvePlayerAction, stepFields } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { TICK_DT } from '../shared/constants'

function setup() {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 90
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '万箭穿心')
  resolvePlayerAction(room, p, slot, p.x + 100, p.y)
  const field = [...room.fields.values()][0]
  if (!field) throw new Error('应有阵法')
  return { room, p, field }
}

function mobNear(room: Room, x: number, y: number, id: string) {
  const m = newMob({ id, type: 'zhuyeqing', x, y })
  m.x = x
  m.y = y
  m.maxHp = 100000
  m.hp = m.maxHp
  room.mobs.set(m.id, m)
  return m
}

describe('万箭穿心（官方 90 级：前方区域持续落箭 + 缚足）', () => {
  it('官方 90 级招，配置落箭半径、间隔、时长与缚足', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '万箭穿心')
    expect(m).toBeDefined()
    expect(m!.level).toBe(90)
    expect(m!.official).toMatchObject({ level: 90 })
    expect(m!.spec.kind).toBe('rain_field')
    if (m!.spec.kind !== 'rain_field') return
    expect(m!.spec.radius).toBeGreaterThan(0)
    expect(m!.spec.interval).toBeGreaterThan(0)
    expect(m!.spec.duration).toBeGreaterThan(0)
    expect(m!.spec.applies.some((a) => a.id === 'fuzu')).toBe(true)
  })

  it('阵内怪按 interval 吃范围伤害并挂缚足，阵外怪不吃', () => {
    const { room, field } = setup()
    const inside = mobNear(room, field.x + 20, field.y, 'm-in')
    const outside = mobNear(room, field.x + 1000, field.y, 'm-out')
    const steps = Math.ceil((field.cdMax + TICK_DT) / TICK_DT)
    for (let i = 0; i < steps; i++) stepFields(room)
    expect(inside.hp).toBeLessThan(inside.maxHp)
    expect(inside.statuses.some((s) => s.id === 'fuzu')).toBe(true)
    expect(outside.hp).toBe(outside.maxHp)
    expect(outside.statuses).toEqual([])
  })

  it('每 interval 只结算一次伤害，不是每 tick 都打', () => {
    const { room, field } = setup()
    const m = mobNear(room, field.x + 20, field.y, 'm-count')
    const steps = Math.ceil((field.cdMax + TICK_DT) / TICK_DT)
    for (let i = 0; i < steps; i++) stepFields(room)
    const evs = room.events.filter((e) => e.type === 'damage' && (e as { targetId: string }).targetId === m.id)
    expect(evs.length).toBeLessThanOrEqual(2)
    expect(evs.length).toBeGreaterThan(0)
  })

  it('切磋对手也算敌人', () => {
    const { room, p, field } = setup()
    const foe = newPlayer('f', '对手', 'haojie', room.map)
    foe.level = 90
    foe.maxHp = 100000
    foe.hp = foe.maxHp
    foe.x = field.x + 20
    foe.y = field.y
    room.players.set(foe.id, foe)
    handleDuelRequest(room, p.id, foe.id)
    handleDuelAccept(room, foe.id)
    const steps = Math.ceil((field.cdMax + TICK_DT) / TICK_DT)
    for (let i = 0; i < steps; i++) stepFields(room)
    expect(foe.hp).toBeLessThan(foe.maxHp)
  })
})
