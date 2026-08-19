import { CLASSES, damageOf, type AttackSpec } from '../shared/classes'
import { MOB_RESPAWN_S, PLAYER_RESPAWN_S } from '../shared/constants'
import { boxesOverlap, meleeBoxOf, mobBox, playerBox } from '../shared/combat'
import { MOBS } from '../shared/mobs'
import type { MobState, PlayerState } from '../shared/types'
import type { Room } from './room'

function hurtMob(room: Room, m: MobState, amount: number, byId: string): void {
  if (m.dead) return
  m.hp = Math.max(0, m.hp - amount)
  m.lastHitBy = byId
  room.events.push({
    type: 'damage', targetKind: 'mob', targetId: m.id,
    amount, x: m.x, y: m.y,
  })
  if (m.hp === 0) killMob(room, m, byId)
}

export function killMob(room: Room, m: MobState, killerId: string | null): void {
  m.dead = true
  m.hp = 0
  m.respawn = MOB_RESPAWN_S
  m.anim = 'dead'
  m.lastHitBy = killerId
  room.events.push({ type: 'death', kind: 'mob', id: m.id })
  // Task 12 在这里结算经验，Task 14 在这里生成掉落
}

function hurtPlayer(room: Room, p: PlayerState, amount: number): void {
  if (p.dead) return
  p.hp = Math.max(0, p.hp - amount)
  room.events.push({
    type: 'damage', targetKind: 'player', targetId: p.id,
    amount, x: p.x, y: p.y,
  })
  if (p.hp === 0) {
    p.dead = true
    p.respawn = PLAYER_RESPAWN_S
    p.anim = 'dead'
    room.events.push({ type: 'death', kind: 'player', id: p.id })
  }
}

/** 结算玩家的一次出招。本任务只实现 melee_box，其余原型见 Task 11 */
export function resolvePlayerAction(room: Room, p: PlayerState, which: 'attack' | 'skill'): void {
  if (p.dead) return
  const cfg = CLASSES[p.cls]
  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill
  if (spec.kind !== 'melee_box') return

  const box = meleeBoxOf(p.x, p.y, p.facing, spec)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!boxesOverlap(box, mobBox(m))) continue
    if (spec.stun) m.stun = spec.stun
    hurtMob(room, m, dmg, p.id)
  }
}

export function resolveMobAttack(room: Room, m: MobState): void {
  if (m.dead) return
  const cfg = MOBS[m.type]
  const reach = {
    x: m.facing === 1 ? m.x : m.x - cfg.attackRange,
    y: m.y - 8,
    w: cfg.attackRange + 20,
    h: 52,
  }
  for (const p of room.players.values()) {
    if (p.dead) continue
    if (!boxesOverlap(reach, playerBox(p))) continue
    hurtPlayer(room, p, cfg.atk)
  }
}
