import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { SIM_DT } from '../shared/constants'
import { tickStatuses } from '../shared/status'

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.huanling.moves.findIndex((m) => m.name === '罡风唤雪铃')
  resolvePlayerAction(room, p, slot)
}

describe('罡风唤雪铃（官方 150 级：摄魂刷新；召唤雪铃持续攻击）', () => {
  it('官方 150 级招，单体挂摄魂，召唤部分不在本轮', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '罡风唤雪铃')
    expect(m).toBeDefined()
    expect(m!.level).toBe(150)
    expect(m!.official).toMatchObject({ level: 150 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.applies?.some((a) => a.id === 'shehun')).toBe(true)
  })

  it('重复命中刷新摄魂时长而不是叠出第二条，DoT 仍按跳结算', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.level = 150
    p.x = 1200
    p.y = 1200
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
    m.x = p.x + 30
    m.y = p.y
    m.maxHp = 999999
    m.hp = 999999
    room.mobs.set(m.id, m)
    p.targetId = m.id
    cast(room, p)
    const first = m.statuses.find((s) => s.id === 'shehun')!
    const firstRemain = first.remain
    for (let i = 0; i < 30; i++) tickStatuses(m.statuses, SIM_DT)
    cast(room, p)
    const all = m.statuses.filter((s) => s.id === 'shehun')
    expect(all).toHaveLength(1)
    expect(all[0].remain).toBe(firstRemain)
    expect(tickStatuses(m.statuses, 3).some((t) => t.id === 'shehun')).toBe(true)
  })

  it('没有命中目标时不改变任何状态（锁定型招的既有语义）', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.level = 150
    room.players.set(p.id, p)
    expect(() => cast(room, p)).not.toThrow()
    expect(p.targetId).toBeNull()
  })
})
