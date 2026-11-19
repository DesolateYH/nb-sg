import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES, powerFor } from '../shared/classes'
import { absorbOf, applyStatus } from '../shared/status'

function setup(withShield: boolean) {
  const room = new Room()
  const p = newPlayer('p', '甲', 'huanling', room.map)
  p.level = 100
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
  m.x = p.x + 30
  m.y = p.y
  m.maxHp = 999999
  m.hp = 999999
  room.mobs.set(m.id, m)
  if (withShield) applyStatus(m.statuses, 'huanlingzhi', 12, 20)
  p.targetId = m.id
  return { room, p, m }
}

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.huanling.moves.findIndex((m) => m.name === '铃引秘箓')
  resolvePlayerAction(room, p, slot)
}

describe('铃引秘箓（官方：目标有吸收护盾则直接击破并追加伤害）', () => {
  it('官方 100 级招，配置写清追加伤害，射程按 240 档', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '铃引秘箓')
    expect(m).toBeDefined()
    expect(m!.level).toBe(100)
    expect(m!.official).toMatchObject({ level: 100, range: 240 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.breakShield?.bonus).toBeGreaterThan(0)
  })

  it('目标无盾时只打基础伤害', () => {
    const { room, p, m } = setup(false)
    cast(room, p)
    const spec = CLASSES.huanling.moves.find((x) => x.name === '铃引秘箓')!.spec
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    const base = Math.round(powerFor('huanling', 100, spec.dmgType) * spec.dmgMul)
    expect(m.maxHp - m.hp).toBe(base)
  })

  it('目标有盾时整盾被击破并追加伤害', () => {
    const noShield = setup(false)
    cast(noShield.room, noShield.p)
    const baseDmg = noShield.m.maxHp - noShield.m.hp

    const withShield = setup(true)
    expect(absorbOf(withShield.m.statuses)).toBe(20)
    cast(withShield.room, withShield.p)
    const spec = CLASSES.huanling.moves.find((x) => x.name === '铃引秘箓')!.spec
    if (spec.kind !== 'targeted' || !spec.breakShield) throw new Error('配置缺失')
    // 盾被击破后，追加伤害直接落在血量上
    expect(absorbOf(withShield.m.statuses)).toBe(0)
    expect(withShield.m.maxHp - withShield.m.hp).toBe(baseDmg + spec.breakShield.bonus)
  })

  it('击破盾的追加伤害不进普通伤害飘字之外，也不产生空事件', () => {
    const { room, p } = setup(true)
    cast(room, p)
    const dmgEvents = room.events.filter((e) => e.type === 'damage')
    expect(dmgEvents).toHaveLength(1)
  })
})
