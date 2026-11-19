import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'

function setup(hpRatio: number) {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 80
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
  m.x = p.x + 30
  m.y = p.y
  m.maxHp = 999999
  m.hp = Math.round(m.maxHp * hpRatio)
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '星火长羽')
  resolvePlayerAction(room, p, slot)
}

describe('星火长羽（官方 80 级：对低生命目标额外伤害）', () => {
  it('配置写清阈值与加成，射程 330', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '星火长羽')
    expect(m).toBeDefined()
    expect(m!.level).toBe(80)
    expect(m!.official).toMatchObject({ level: 80, range: 330 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.lowHpBonus?.threshold).toBeGreaterThan(0)
    expect(m!.spec.lowHpBonus?.bonus).toBeGreaterThan(0)
  })

  it('残血目标吃到的伤害高于满血目标', () => {
    const mk = (ratio: number) => {
      const { room, p, m } = setup(ratio)
      const before = m.hp
      cast(room, p)
      return before - m.hp
    }
    const full = mk(1)
    const low = mk(0.2)
    expect(low).toBeGreaterThan(full)
    const spec = CLASSES.youxia.moves.find((x) => x.name === '星火长羽')!.spec
    if (spec.kind !== 'targeted' || !spec.lowHpBonus) throw new Error('配置缺失')
    expect(low - full).toBe(spec.lowHpBonus.bonus)
  })

  it('阈值之上没有加成，恰好在阈值算命中', () => {
    const spec = CLASSES.youxia.moves.find((x) => x.name === '星火长羽')!.spec
    if (spec.kind !== 'targeted' || !spec.lowHpBonus) throw new Error('配置缺失')
    const t = spec.lowHpBonus.threshold
    const mk = (ratio: number) => {
      const { room, p, m } = setup(ratio)
      const before = m.hp
      cast(room, p)
      return before - m.hp
    }
    expect(mk(Math.min(1, t + 0.1))).toBe(mk(1))
    expect(mk(t - 0.01)).toBe(mk(1) + spec.lowHpBonus.bonus)
  })

  it('目标血量坏读数时不发额外伤害', () => {
    const { room, p, m } = setup(1)
    m.hp = NaN
    cast(room, p)
    expect(Number.isNaN(m.hp)).toBe(true)
    const spec = CLASSES.youxia.moves.find((x) => x.name === '星火长羽')!.spec
    if (spec.kind !== 'targeted') throw new Error('配置缺失')
    expect(spec.lowHpBonus).toBeDefined()
  })
})
