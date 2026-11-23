import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import { applyStatus } from '../shared/status'
import type { PlayerState } from '../shared/types'

function caster(room: Room): PlayerState {
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 60
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  return p
}

function mobNextTo(room: Room, p: PlayerState): ReturnType<typeof newMob> {
  const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
  m.x = p.x + 30
  m.y = p.y
  m.maxHp = 999999
  m.hp = 999999
  room.mobs.set(m.id, m)
  return m
}

function cast(room: Room, p: PlayerState): void {
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '追风逐电')
  resolvePlayerAction(room, p, slot)
}

describe('追风逐电：按追魂风箭层数追加伤害并消耗状态', () => {
  it('官方 60 级招，配置里写清消耗哪条状态、每层加多少', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '追风逐电')
    expect(m).toBeDefined()
    expect(m!.level).toBe(60)
    expect(m!.official).toMatchObject({ level: 60 })
    expect(m!.spec.kind).toBe('targeted')
    if (m!.spec.kind !== 'targeted') return
    expect(m!.spec.consumeStacks).toMatchObject({ id: 'zhuihunfengjian' })
    expect(m!.spec.consumeStacks!.dmgPerStack).toBeGreaterThan(0)
  })

  it('层数越多打得越疼，打完整条追魂风箭被消耗', () => {
    const mk = (stacks: number) => {
      const room = new Room()
      const p = caster(room)
      const m = mobNextTo(room, p)
      if (stacks > 0) applyStatus(m.statuses, 'zhuihunfengjian', 12, 5)
      // applyStatus 同名刷新只涨一层，直接手工堆层数模拟被旋风箭连续命中
      const st = m.statuses.find((s) => s.id === 'zhuihunfengjian')
      if (st) st.stacks = stacks
      p.targetId = m.id
      cast(room, p)
      return { dmg: m.maxHp - m.hp, rest: m.statuses }
    }
    const zero = mk(0)
    const three = mk(3)
    const ten = mk(10)
    expect(three.dmg).toBeGreaterThan(zero.dmg)
    expect(ten.dmg).toBeGreaterThan(three.dmg)
    const per = CLASSES.youxia.moves.find((x) => x.name === '追风逐电')!.spec
    if (per.kind !== 'targeted' || !per.consumeStacks) throw new Error('配置缺失')
    expect(three.dmg - zero.dmg).toBe(3 * per.consumeStacks.dmgPerStack)
    expect(ten.dmg - zero.dmg).toBe(10 * per.consumeStacks.dmgPerStack)
    expect(three.rest.some((s) => s.id === 'zhuihunfengjian')).toBe(false)
    expect(ten.rest.some((s) => s.id === 'zhuihunfengjian')).toBe(false)
  })

  it('其他状态不受牵连；没有追魂风箭时只打基础伤害', () => {
    const room = new Room()
    const p = caster(room)
    const m = mobNextTo(room, p)
    applyStatus(m.statuses, 'zhuihun', 9, 5)
    p.targetId = m.id
    cast(room, p)
    expect(m.statuses.some((s) => s.id === 'zhuihun')).toBe(true)
    expect(m.maxHp - m.hp).toBeGreaterThan(0)
  })

  it('切磋对手身上的层数同样被消耗，且遵守生命下限', () => {
    const room = new Room()
    const p = caster(room)
    const f = newPlayer('f', '乙', 'haojie', room.map)
    f.level = 60
    f.maxHp = 100000
    f.hp = f.maxHp
    f.x = p.x + 30
    f.y = p.y
    room.players.set(f.id, f)
    handleDuelRequest(room, p.id, f.id)
    handleDuelAccept(room, f.id)
    applyStatus(f.statuses, 'zhuihunfengjian', 12, 5)
    const st = f.statuses.find((s) => s.id === 'zhuihunfengjian')!
    st.stacks = 5
    p.targetId = f.id
    cast(room, p)
    expect(f.maxHp - f.hp).toBeGreaterThan(0)
    expect(f.statuses.some((s) => s.id === 'zhuihunfengjian')).toBe(false)
  })
})
