import { CLASSES, damageOf, type AttackSpec } from '../shared/classes'
import {
  DROP_TTL_S, KNOCKBACK_STUN_S, LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN,
  MOB_RESPAWN_S, PLAYER_H, PLAYER_RESPAWN_S, PLAYER_W,
  SIM_DT, SUBSTEPS_PER_TICK, expToNext,
} from '../shared/constants'
import { rollDrops } from './spawner'
import { boxesOverlap, circleHitsBox, meleeBoxOf, mobBox, playerBox } from '../shared/combat'
import { MOBS } from '../shared/mobs'
import { stepProjectile } from '../shared/sim'
import type { MobState, PlayerState, ProjectileState } from '../shared/types'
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

export function grantExp(room: Room, playerId: string, amount: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead || amount <= 0) return

  p.exp += amount
  while (p.exp >= expToNext(p.level)) {
    p.exp -= expToNext(p.level)
    p.level += 1
    p.maxHp += LEVELUP_HP_GAIN
    p.atk += LEVELUP_ATK_GAIN
    p.hp = p.maxHp
    room.events.push({ type: 'levelup', playerId: p.id, level: p.level })
  }
  room.markDirty(p.id)
}

export function killMob(
  room: Room, m: MobState, killerId: string | null, rand: () => number = Math.random,
): void {
  m.dead = true
  m.hp = 0
  m.respawn = MOB_RESPAWN_S
  m.anim = 'dead'
  m.lastHitBy = killerId
  room.events.push({ type: 'death', kind: 'mob', id: m.id })

  if (killerId) grantExp(room, killerId, MOBS[m.type].exp)

  for (const d of rollDrops(m.type, rand)) {
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: d.itemId, count: d.count, x: m.x, y: m.y, ttl: DROP_TTL_S })
    room.events.push({ type: 'drop', dropId: id, itemId: d.itemId, x: m.x, y: m.y })
  }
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

function centerOf(p: PlayerState): { cx: number; cy: number } {
  return { cx: p.x + PLAYER_W / 2, cy: p.y + PLAYER_H / 2 }
}

function applyMelee(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'melee_box' }>): void {
  const box = meleeBoxOf(p.x, p.y, p.facing, spec)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!boxesOverlap(box, mobBox(m))) continue
    if (spec.stun) m.stun = spec.stun
    hurtMob(room, m, dmg, p.id)
  }
}

function applySelfAoe(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'self_aoe' }>): void {
  const { cx, cy } = centerOf(p)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circleHitsBox(cx, cy, spec.radius, mobBox(m))) continue
    m.vx = (m.x < cx ? -1 : 1) * spec.knockback
    // 给一小段硬直，否则下一个子步 stepMob 的 AI 就把 vx 覆盖掉，击退等于没做
    m.stun = Math.max(m.stun, KNOCKBACK_STUN_S)
    hurtMob(room, m, dmg, p.id)
  }
}

function spawnProjectile(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'projectile' }>): void {
  const { cx, cy } = centerOf(p)
  const pr: ProjectileState = {
    id: room.nextProjId(),
    kind: spec.proj,
    ownerId: p.id,
    x: cx + p.facing * (PLAYER_W / 2 + 6),
    y: cy,
    vx: p.facing * spec.speed,
    vy: 0,
    radius: spec.radius,
    damage: damageOf(p.atk, spec.dmgMul),
    slowSec: spec.slow ?? 0,
    traveled: 0,
    maxRange: spec.maxRange,
  }
  room.projectiles.set(pr.id, pr)
}

function applyGroundAoe(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ground_aoe' }>): void {
  const { cx, cy } = centerOf(p)
  const landX = Math.max(0, Math.min(room.map.width, cx + p.facing * spec.range))
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circleHitsBox(landX, cy, spec.radius, mobBox(m))) continue
    hurtMob(room, m, dmg, p.id)
  }
}

function applyAllyArea(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_area' }>): void {
  const { cx, cy } = centerOf(p)
  for (const other of room.players.values()) {
    if (other.dead) continue
    if (!circleHitsBox(cx, cy, spec.radius, playerBox(other))) continue
    const before = other.hp
    other.hp = Math.min(other.maxHp, other.hp + spec.heal)
    room.events.push({
      type: 'heal', targetId: other.id,
      amount: other.hp - before, x: other.x, y: other.y,
    })
  }
}

/** 结算玩家的一次出招，覆盖全部 5 种判定原型 */
export function resolvePlayerAction(room: Room, p: PlayerState, which: 'attack' | 'skill'): void {
  if (p.dead) return
  if (which === 'skill' && !p.hasSkill) return
  const cfg = CLASSES[p.cls]
  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill

  switch (spec.kind) {
    case 'melee_box': applyMelee(room, p, spec); break
    case 'self_aoe': applySelfAoe(room, p, spec); break
    case 'projectile': spawnProjectile(room, p, spec); break
    case 'ground_aoe': applyGroundAoe(room, p, spec); break
    case 'ally_area': applyAllyArea(room, p, spec); break
  }
}

/** 每 tick 推进全部弹丸并结算命中 */
export function stepProjectiles(room: Room): void {
  for (const pr of [...room.projectiles.values()]) {
    let alive = true
    for (let i = 0; i < SUBSTEPS_PER_TICK && alive; i++) {
      alive = stepProjectile(pr, SIM_DT, room.map)
      if (!alive) break
      for (const m of room.mobs.values()) {
        if (m.dead) continue
        if (!circleHitsBox(pr.x, pr.y, pr.radius, mobBox(m))) continue
        if (pr.slowSec > 0) m.slow = pr.slowSec
        hurtMob(room, m, pr.damage, pr.ownerId)
        alive = false
        break
      }
    }
    if (!alive) room.projectiles.delete(pr.id)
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
