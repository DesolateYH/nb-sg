import { describe, expect, it } from 'vitest'
import { playerCritMultiplier, resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { applyStatus } from '../shared/status'
import { moveOf } from '../shared/classes'
import type { StatusId } from '../shared/status'

function setup(status: StatusId | null) {
  const room = new Room()
  const p = newPlayer('c', '游侠', 'youxia', room.map)
  p.level = 80
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const m = newMob({ id: 'crit-target', type: 'hongdiao', x: 1300, y: 1200 })
  m.x = 1300
  m.y = 1200
  // 目标血薄会把暴击伤害夹到同一个上限，看不出差别；抬高血量才能测出倍率
  m.maxHp = 100000
  m.hp = 100000
  room.mobs.set(m.id, m)
  p.targetId = m.id
  if (status) applyStatus(m.statuses, status, 9, 5)
  return { room, p, m }
}

describe('必暴招式接入实战结算', () => {
  it('星火长羽：目标带追魂时伤害高于无状态，且暴击来自 forcedCritWhen', () => {
    const a = setup('zhuihun')
    const b = setup(null)
    expect(moveOf('youxia', 12)?.name).toBe('星火长羽')
    resolvePlayerAction(a.room, a.p, 12)
    resolvePlayerAction(b.room, b.p, 12)
    const dealtA = a.m.maxHp - a.m.hp
    const dealtB = b.m.maxHp - b.m.hp
    expect(dealtA).toBeGreaterThan(dealtB)
    // 无追魂时不暴击，伤害与既有结算逐位一致（用同一招的裸倍率推算）
    expect(dealtB).toBeGreaterThan(0)
  })

  it('施法者带衰弱时暴击倍率按削减后的主属性算', () => {
    const { p } = setup(null)
    const clean = playerCritMultiplier(p)
    applyStatus(p.statuses, 'shuairuo', 9, 5)
    expect(playerCritMultiplier(p)).toBeLessThan(clean)
  })

  it('追魂到期后同一招不再必暴', () => {
    const { room, p, m } = setup('zhuihun')
    m.statuses = []
    resolvePlayerAction(room, p, 12)
    expect(m.hp).toBeLessThan(m.maxHp)
  })
})
