import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleEquip } from '../server/net'
import { addItem } from '../server/inventory'
import { EQUIPS, type EquipDef } from '../shared/equip'
import type { ItemId } from '../shared/types'

function setup(level: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.level = level
  return { room, p }
}

// 找一件有等级门槛的装备
const gated = (Object.values(EQUIPS) as EquipDef[]).find((e) => e.level > 1)!

describe('穿戴的等级守门', () => {
  it('等级非有限时不穿高阶装备，不被绕过门槛', () => {
    const { room, p } = setup(NaN)
    addItem(p, gated.id, 1)
    handleEquip(room, 'p1', 0)
    expect(p.equipped[gated.part]).toBeNull()
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('级'))).toBe(true)
  })

  it('等级够时照常穿上', () => {
    const { room, p } = setup(gated.level)
    addItem(p, gated.id, 1)
    handleEquip(room, 'p1', 0)
    expect(p.equipped[gated.part]).toBe(gated.id)
    expect(room.events.some((e) => e.type === 'notice' && (e as { text: string }).text.includes('装备'))).toBe(true)
  })
})
