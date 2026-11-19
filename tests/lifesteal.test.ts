import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { applyStatus } from '../shared/status'

function setup(stacks: number) {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 45
  p.x = 1200
  p.y = 1200
  p.hp = 10
  room.players.set(p.id, p)
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
  m.x = p.x + 30
  m.y = p.y
  m.maxHp = 999999
  m.hp = 999999
  room.mobs.set(m.id, m)
  if (stacks > 0) {
    applyStatus(m.statuses, 'zhuihunfengjian', 12, 5)
    m.statuses[0].stacks = stacks
  }
  p.targetId = m.id
  return { room, p, m }
}

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '风驰箭走')
  resolvePlayerAction(room, p, slot)
}

describe('风驰箭走（官方：按伤害吸血，追魂风箭层数越多吸得越多）', () => {
  it('官方 45 级招，配置里写清吸血基数与每层加成', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '风驰箭走')
    expect(m).toBeDefined()
    expect(m!.level).toBe(45)
    expect(m!.official).toMatchObject({ level: 45 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.lifesteal).toMatchObject({ id: 'zhuihunfengjian' })
    expect(m!.spec.lifesteal!.base).toBeGreaterThan(0)
    expect(m!.spec.lifesteal!.perStack).toBeGreaterThan(0)
  })

  it('层数越多回血越多，且不消耗追魂风箭', () => {
    const healOf = (stacks: number) => {
      const { room, p, m } = setup(stacks)
      cast(room, p)
      const healEv = room.events.find((e) => e.type === 'heal')
      return {
        healed: p.hp - 10,
        event: healEv ? (healEv as { amount: number }).amount : 0,
        stillHasStack: m.statuses.some((s) => s.id === 'zhuihunfengjian'),
      }
    }
    const a = healOf(0)
    const b = healOf(5)
    expect(a.healed).toBeGreaterThan(0)
    expect(b.healed).toBeGreaterThan(a.healed)
    expect(b.healed).toBe(b.event)
    expect(b.stillHasStack).toBe(true)
  })

  it('吸血不超过生命上限，也不刷 0 点飘字', () => {
    const { room, p } = setup(10)
    p.hp = p.maxHp
    cast(room, p)
    expect(p.hp).toBe(p.maxHp)
    expect(room.events.some((e) => e.type === 'heal')).toBe(false)
  })

  it('没吸血配置的招式不会顺带回血', () => {
    const { room, p } = setup(10)
    const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '飞羽弩箭')
    resolvePlayerAction(room, p, slot)
    expect(p.hp).toBe(10)
  })
})
