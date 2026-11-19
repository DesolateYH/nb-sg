import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { CLASSES } from '../shared/classes'
import { damageTakenMulOf } from '../shared/status'
import { describeSpec } from '../client/ui/skillInfo'

function setup() {
  const room = new Room()
  const caster = newPlayer('c', '甲', 'xianshushi', room.map)
  caster.level = 1
  caster.x = 1200
  caster.y = 1200
  room.players.set(caster.id, caster)
  const near = newPlayer('n', '乙', 'jianshi', room.map)
  near.x = 1240
  near.y = 1200
  room.players.set(near.id, near)
  const far = newPlayer('f', '丙', 'haojie', room.map)
  far.x = 1800
  far.y = 1200
  room.players.set(far.id, far)
  return { room, caster, near, far }
}

function cast(room: Room, caster: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.xianshushi.moves.findIndex((m) => m.name === '玄冰护盾')
  resolvePlayerAction(room, caster, slot)
}

describe('仙术士 1 级玄冰护盾（官方：己方多人玄盾，受伤 −10%）', () => {
  it('招式在 1 级解锁，几何与强度都能从 spec 现算', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '玄冰护盾')
    expect(m).toBeDefined()
    expect(m!.level).toBe(1)
    expect(m!.official).toMatchObject({ level: 1 })
    expect(m!.spec.kind).toBe('ally_area_buff')
    if (m!.spec.kind !== 'ally_area_buff') return
    expect(m!.spec.radius).toBeGreaterThan(0)
    expect(m!.spec.applies.some((a) => a.id === 'xiandun' && a.mag === 0.9)).toBe(true)
  })

  it('给施法者与范围内队友挂玄盾，范围外队友不吃', () => {
    const { room, caster, near, far } = setup()
    cast(room, caster)
    expect(damageTakenMulOf(caster.statuses)).toBeCloseTo(0.9)
    expect(damageTakenMulOf(near.statuses)).toBeCloseTo(0.9)
    expect(damageTakenMulOf(far.statuses)).toBe(1)
  })

  it('死了的队友不吃 buff', () => {
    const { room, caster, near } = setup()
    near.dead = true
    cast(room, caster)
    expect(near.statuses).toEqual([])
  })

  it('重复施放刷新玄盾而不是叠出第二个实例', () => {
    const { room, caster, near } = setup()
    cast(room, caster)
    cast(room, caster)
    expect(caster.statuses.filter((s) => s.id === 'xiandun')).toHaveLength(1)
    expect(near.statuses.filter((s) => s.id === 'xiandun')).toHaveLength(1)
  })

  it('技能说明写清是范围减伤、不是单体或治疗', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '玄冰护盾')!
    const info = describeSpec(m.spec)
    expect(info.proto).toContain('己方')
    expect(info.proto).toContain('范围')
    expect(info.extra.join()).toContain('玄盾')
  })
})
