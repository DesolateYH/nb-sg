import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction } from '../server/combatResolve'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { attackCdFor, attackRangeOf, CLASSES } from '../shared/classes'
import { CENTER_X, CENTER_Y, MOB_R, PLAYER_R, RANGE_SLACK, SIM_DT } from '../shared/constants'

const REACH = attackRangeOf('jianshi') + PLAYER_R + MOB_R

function setup(dist: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  p.x = CENTER_X; p.y = CENTER_Y; p.attackCd = 0
  p.targetId = 'm1'
  room.players.set(p.id, p)
  const m = newMob({ id: 'm1', type: 'zhuyeqing', x: CENTER_X + dist, y: CENTER_Y })
  m.x = CENTER_X + dist
  m.y = CENTER_Y
  m.hp = 999999
  room.mobs.set(m.id, m)
  const ctx: StepCtx = {
    dt: SIM_DT, map: room.map, speed: CLASSES.jianshi.speed,
    attackCd: attackCdFor('jianshi', 1), attackRange: attackRangeOf('jianshi'),
    rangeSlack: RANGE_SLACK, targetPos: { x: m.x, y: m.y },
  }
  return { room, p, m, ctx }
}

describe('射程容差只在开火闸，不进伤害结算', () => {
  it('slack 死区内会出招，但伤害仍按严格射程判 —— 超出就不掉血', () => {
    const { room, p, m, ctx } = setup(REACH + RANGE_SLACK / 2)
    expect(stepPlayer(p, null, ctx).some((a) => a.type === 'attack')).toBe(true)
    const before = m.hp
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(before)
  })

  it('超出 slack 仍然既不出招也不掉血', () => {
    const { room, p, m, ctx } = setup(REACH + RANGE_SLACK + 10)
    expect(stepPlayer(p, null, ctx).some((a) => a.type === 'attack')).toBe(false)
    const before = m.hp
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(before)
  })

  it('严格射程内正常出招且掉血', () => {
    const { room, p, m, ctx } = setup(REACH - 1)
    expect(stepPlayer(p, null, ctx).some((a) => a.type === 'attack')).toBe(true)
    const before = m.hp
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBeLessThan(before)
  })
})
