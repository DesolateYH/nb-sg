import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { applyStatus } from '../shared/status'

function setup(shield: number) {
  const room = new Room()
  const p = newPlayer('p', '甲', 'huanling', room.map)
  p.level = 140
  p.facing = 0
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 60, y: p.y })
  m.x = p.x + 60
  m.y = p.y
  m.maxHp = 999999
  m.hp = 999999
  room.mobs.set(m.id, m)
  if (shield > 0) applyStatus(m.statuses, 'huanlingzhi', 12, shield)
  return { room, p, m }
}

function cast(room: Room, p: ReturnType<typeof newPlayer>): void {
  const slot = CLASSES.huanling.moves.findIndex((m) => m.name === '灵蝶翩幻梦')
  resolvePlayerAction(room, p, slot)
}

describe('灵蝶翩幻梦「有盾时按盾加伤」（官方 140 级）', () => {
  it('配置里写清每层盾加多少伤害', () => {
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵蝶翩幻梦')!.spec
    expect(spec.kind).toBe('line_aoe')
    if (spec.kind !== 'line_aoe') return
    expect(spec.shieldBonus?.perShield).toBeGreaterThan(0)
  })

  it('无盾目标只吃基础伤害，有盾目标额外吃盾量加成', () => {
    const base = setup(0)
    cast(base.room, base.p)
    const baseDmg = base.m.maxHp - base.m.hp

    const shielded = setup(40)
    cast(shielded.room, shielded.p)
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵蝶翩幻梦')!.spec
    if (spec.kind !== 'line_aoe' || !spec.shieldBonus) throw new Error('配置缺失')
    const bonus = Math.round(40 * spec.shieldBonus.perShield)
    // 血损 = 基础 + 加伤 − 盾吸收（加伤不绕过盾，这也是官方语义）
    expect(shielded.m.maxHp - shielded.m.hp).toBe(baseDmg + bonus - 40)
    // 飘字报的是盾吸收后实际掉的血，不加伤时会是 baseDmg − 40
    const ev = shielded.room.events.find((e) => e.type === 'damage')
    expect(ev).toMatchObject({ amount: baseDmg + bonus - 40 })
    // 伤害远超盾量，盾被这次命中打光
    expect(shielded.m.statuses.some((s) => s.id === 'huanlingzhi')).toBe(false)
  })

  it('多目标时按各自盾量分别加伤，互不串台', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.level = 140
    p.facing = 0
    room.players.set(p.id, p)
    const mk = (id: string, shield: number) => {
      const m = newMob({ id, type: 'zhuyeqing', x: p.x + 60, y: p.y })
      m.x = p.x + 60
      m.y = p.y
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      if (shield > 0) applyStatus(m.statuses, 'huanlingzhi', 12, shield)
      return m
    }
    const a = mk('a', 0)
    const b = mk('b', 30)
    cast(room, p)
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵蝶翩幻梦')!.spec
    if (spec.kind !== 'line_aoe' || !spec.shieldBonus) throw new Error('配置缺失')
    const bonus = Math.round(30 * spec.shieldBonus.perShield)
    // 每个目标按自己的盾量加伤再被自己的盾吸收：b 比 a 多 bonus−30 点血损
    expect(b.maxHp - b.hp).toBe((a.maxHp - a.hp) + bonus - 30)
    expect(b.statuses.some((s) => s.id === 'huanlingzhi')).toBe(false)
  })
})
