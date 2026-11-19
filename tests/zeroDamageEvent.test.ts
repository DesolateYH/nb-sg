import { describe, it, expect } from 'vitest'
import {
  applyMobStatusTick, applyPlayerStatusTick, hurtMob, hurtPlayer,
} from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { OUT_OF_COMBAT_S } from '../shared/constants'

describe('零伤害 / 非法伤害不产生飘字与战斗标记', () => {
  it('怪的 DoT 跳 0 点时不推 damage 事件，也不改血', () => {
    const room = new Room()
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    m.lastHitBy = 'p'
    room.mobs.set(m.id, m)
    const hp = m.hp
    applyMobStatusTick(room, m, { id: 'zhongdu', effect: 'dot', amount: 0 })
    expect(m.hp).toBe(hp)
    expect(room.events.filter((e) => e.type === 'damage')).toEqual([])
  })

  it('玩家的 DoT 跳 0 点时同样安静', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    room.players.set(p.id, p)
    const hp = p.hp
    applyPlayerStatusTick(room, p, { id: 'zhongdu', effect: 'dot', amount: 0 })
    expect(p.hp).toBe(hp)
    expect(room.events.filter((e) => e.type === 'damage')).toEqual([])
  })

  it('NaN / Infinity 伤害不把血毒成 NaN，也不刷飘字', () => {
    const room = new Room()
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    room.mobs.set(m.id, m)
    const hp = m.hp
    applyMobStatusTick(room, m, { id: 'zhongdu', effect: 'dot', amount: NaN })
    applyMobStatusTick(room, m, { id: 'zhongdu', effect: 'dot', amount: Infinity })
    expect(m.hp).toBe(hp)
    expect(room.events.filter((e) => e.type === 'damage')).toEqual([])
  })

  it('直接对怪/玩家结算 0 或负伤害也不入战、不刷事件', () => {
    const room = new Room()
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    room.mobs.set(m.id, m)
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    room.players.set(p.id, p)
    hurtMob(room, m, 0, 'p')
    hurtMob(room, m, -5, 'p')
    hurtPlayer(room, p, 0)
    expect(m.combat).toBe(0)
    expect(p.combat).toBe(0)
    expect(room.events.filter((e) => e.type === 'damage')).toEqual([])
  })

  it('正伤害路径逐位不变（回归守住）', () => {
    const room = new Room()
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    room.mobs.set(m.id, m)
    const hp = m.hp
    hurtMob(room, m, 7, 'p')
    expect(m.hp).toBe(hp - 7)
    expect(m.combat).toBe(OUT_OF_COMBAT_S)
    expect(room.events).toMatchObject([{ type: 'damage', amount: 7 }])
  })
})
