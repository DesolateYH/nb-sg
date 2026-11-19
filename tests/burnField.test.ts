import { describe, it, expect } from 'vitest'
import { resolvePlayerAction, stepFields } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { TICK_DT } from '../shared/constants'
import type { FieldState, PlayerState } from '../shared/types'

function setup() {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 50
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  return { room, p }
}

function cast(room: Room, p: PlayerState): FieldState {
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '炙火长箭')
  resolvePlayerAction(room, p, slot, p.x + 100, p.y)
  const f = [...room.fields.values()].find((x) => x.ownerId === p.id)
  if (!f) throw new Error('应有阵法')
  return f
}

let seq = 0
function mobAt(room: Room, x: number, y: number) {
  const m = newMob({ id: `m${seq++}`, type: 'zhuyeqing', x, y })
  m.x = x
  m.y = y
  room.mobs.set(m.id, m)
  return m
}

describe('炙火长箭（官方 50 级：向前射火焰箭，落地持续燃烧，DoT + 缚足）', () => {
  it('官方招式配置：落地范围、DoT 与缚足、存活时长', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '炙火长箭')
    expect(m).toBeDefined()
    expect(m!.level).toBe(50)
    expect(m!.official).toMatchObject({ level: 50, range: 330 })
    expect(m!.spec.kind).toBe('burn_field')
    if (m!.spec.kind !== 'burn_field') return
    expect(m!.spec.radius).toBeGreaterThan(0)
    expect(m!.spec.duration).toBeGreaterThan(0)
    expect(m!.spec.applies.some((a) => a.id === 'zhongdu')).toBe(true)
    expect(m!.spec.applies.some((a) => a.id === 'fuzu')).toBe(true)
  })

  it('阵内怪每 tick 被续上 DoT 与缚足，阵外怪不受影响', () => {
    const { room, p } = setup()
    const f = cast(room, p)
    const inside = mobAt(room, f.x + 20, f.y)
    const outside = mobAt(room, f.x + 1000, f.y)
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(inside.statuses.some((s) => s.id === 'zhongdu')).toBe(true)
    expect(inside.statuses.some((s) => s.id === 'fuzu')).toBe(true)
    expect(outside.statuses).toEqual([])
    // 阵法不自动攻击：血量只会被状态跳改，stepFields 本身不打直伤
    expect(room.fields.has(f.id)).toBe(true)
  })

  it('切磋对手也算「敌人」，会被燃烧阵挂状态', () => {
    const { room, p } = setup()
    const f = cast(room, p)
    const foe = newPlayer('foe', '对手', 'haojie', room.map)
    foe.x = f.x + 20
    foe.y = f.y
    room.players.set(foe.id, foe)
    handleDuelRequest(room, p.id, foe.id)
    handleDuelAccept(room, foe.id)
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(foe.statuses.some((s) => s.id === 'zhongdu')).toBe(true)
  })

  it('阵法到期后不再续状态', () => {
    const { room, p } = setup()
    const f = cast(room, p)
    const inside = mobAt(room, f.x + 20, f.y)
    for (let i = 0; i < 4; i++) stepFields(room)
    f.ttl = TICK_DT
    stepFields(room)
    expect(room.fields.size).toBe(0)
    const count = inside.statuses.filter((s) => s.id === 'zhongdu').length
    for (let i = 0; i < 10; i++) stepFields(room)
    expect(inside.statuses.filter((s) => s.id === 'zhongdu').length).toBe(count)
  })
})
