import { describe, it, expect } from 'vitest'
import { hurtMob, hurtPlayer } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { applyStatus } from '../shared/status'

function notices(room: Room) {
  return room.events.filter((e) => e.type === 'notice')
    .map((e) => ({ playerId: (e as { playerId?: string }).playerId, text: (e as { text: string }).text }))
}

describe('护盾吸收反馈', () => {
  it('玩家挨打被盾吃满时有「吸收」提示，血量不变', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.hp = 50
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'huanlingzhi', 12, 30)
    hurtPlayer(room, p, 20)
    expect(p.hp).toBe(50)
    expect(notices(room)).toHaveLength(1)
    expect(notices(room)[0].playerId).toBe('p')
    expect(notices(room)[0].text).toContain('吸收')
  })

  it('盾不够时提示报实际吸收量，剩余伤害才扣血', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.hp = 50
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'huanlingzhi', 12, 10)
    hurtPlayer(room, p, 25)
    expect(p.hp).toBe(35)
    expect(notices(room)[0].text).toContain('10')
  })

  it('没有护盾时不刷空提示', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.hp = 50
    room.players.set(p.id, p)
    hurtPlayer(room, p, 20)
    expect(notices(room)).toEqual([])
  })

  it('怪的盾被玩家打破时，给出手者一条吸收提示', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    room.mobs.set(m.id, m)
    applyStatus(m.statuses, 'huanlingzhi', 12, 10)
    hurtMob(room, m, 20, p.id)
    expect(notices(room)).toHaveLength(1)
    expect(notices(room)[0].playerId).toBe(p.id)
    expect(notices(room)[0].text).toContain('吸收')
  })
})
