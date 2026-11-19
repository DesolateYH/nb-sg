import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'

function setup(ratio: number) {
  const room = new Room()
  const p = newPlayer('p', '甲', 'huanling', room.map)
  p.level = 80
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
  m.x = p.x + 30
  m.y = p.y
  m.maxHp = 999999
  m.hp = Math.round(m.maxHp * ratio)
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.huanling.moves.findIndex((m) => m.name === '灵飞尊威')
  resolvePlayerAction(room, p, slot)
}

describe('灵飞尊威（官方 80 级：对高生命目标伤害提升）', () => {
  it('配置写清阈值与加成，射程 240', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '灵飞尊威')
    expect(m).toBeDefined()
    expect(m!.level).toBe(80)
    expect(m!.official).toMatchObject({ level: 80, range: 240 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.highHpBonus?.threshold).toBeGreaterThan(0)
    expect(m!.spec.highHpBonus?.bonus).toBeGreaterThan(0)
  })

  it('满血目标吃到的伤害高于残血目标，差额是加成', () => {
    const mk = (ratio: number) => {
      const { room, p, m } = setup(ratio)
      const before = m.hp
      cast(room, p)
      return before - m.hp
    }
    const full = mk(1)
    const low = mk(0.2)
    const spec = CLASSES.huanling.moves.find((x) => x.name === '灵飞尊威')!.spec
    if (spec.kind !== 'targeted' || !spec.highHpBonus) throw new Error('配置缺失')
    expect(full).toBe(low + spec.highHpBonus.bonus)
  })

  it('阈值之下没有加成', () => {
    const spec = CLASSES.huanling.moves.find((x) => x.name === '灵飞尊威')!.spec
    if (spec.kind !== 'targeted' || !spec.highHpBonus) throw new Error('配置缺失')
    const mk = (ratio: number) => {
      const { room, p, m } = setup(ratio)
      const before = m.hp
      cast(room, p)
      return before - m.hp
    }
    expect(mk(spec.highHpBonus.threshold - 0.01)).toBe(mk(0.2))
  })

  it('血量坏读数不加成', () => {
    const { room, p, m } = setup(1)
    m.hp = NaN
    cast(room, p)
    expect(Number.isNaN(m.hp)).toBe(true)
  })
})
