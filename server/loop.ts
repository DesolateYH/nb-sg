import { CLASSES, castTimeOf } from '../shared/classes'
import {
  MAX_INPUTS_PER_SEC, PLAYER_H, PLAYER_W, SIM_DT, SUBSTEPS_PER_TICK,
  TICK_DT, TICK_RATE, expToNext,
} from '../shared/constants'
import { stepMob, stepPlayer } from '../shared/sim'
import type { DropNet, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg } from '../shared/protocol'
import type { DropState, Input, MobState, PlayerState, ProjectileState } from '../shared/types'
import type { ClientCtx, Room } from './room'
import { resolveMobAttack, resolvePlayerAction, stepProjectiles } from './combatResolve'

const IDLE_INPUT: Input = {
  seq: -1, left: false, right: false, jump: false, attack: false, skill: false,
}
const MAX_MISSED_SUBSTEPS = SUBSTEPS_PER_TICK * 3

/** 取本子步该用的输入：队列有就用队列，没有就沿用上一条，超时后静止 */
function nextInput(c: ClientCtx): Input {
  const queued = c.inputQueue.shift()
  if (queued) {
    c.lastAckSeq = queued.seq
    c.lastInputApplied = queued
    c.missedSubsteps = 0
    return queued
  }
  c.missedSubsteps++
  if (c.missedSubsteps <= MAX_MISSED_SUBSTEPS && c.lastInputApplied) {
    return c.lastInputApplied
  }
  return IDLE_INPUT
}

/**
 * 广播一次出招，客户端据此给远端玩家播特效。
 * 只在这一处推：resolvePlayerAction 里那些 return 掉的情况（死亡、没学会技能）
 * 不该有表现，所以守卫条件与它保持一致。
 */
function pushCastEvent(room: Room, p: PlayerState, which: 'attack' | 'skill'): void {
  if (p.dead) return
  if (which === 'skill' && !p.hasSkill) return
  room.events.push({
    type: 'cast',
    playerId: p.id,
    cls: p.cls,
    which,
    x: Math.round(p.x * 100) / 100,
    y: Math.round(p.y * 100) / 100,
    facing: p.facing,
  })
}

function applyInputs(room: Room): void {
  for (const [id, p] of room.players) {
    const c = room.clients.get(id)
    if (!c) continue
    const cfg = CLASSES[p.cls]
    const cast = castTimeOf(p.cls)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const input = nextInput(c)
      const actions = stepPlayer(p, input, SIM_DT, room.map, cfg.speed, cfg.attackCd, cfg.skillCd, cast)
      for (const a of actions) {
        // castDone 是蓄气结束的那一步，与无蓄气的 skill 一样按技能结算
        const which: 'attack' | 'skill' = a.type === 'attack' ? 'attack' : 'skill'
        resolvePlayerAction(room, p, which)
        pushCastEvent(room, p, which)
      }
    }
  }
}

/** 取水平方向最近的活着的玩家 */
function nearestPlayer(room: Room, m: MobState): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null
  let bestD = Infinity
  for (const p of room.players.values()) {
    if (p.dead) continue
    const d = Math.abs(p.x + PLAYER_W / 2 - m.x)
    if (d < bestD) {
      bestD = d
      best = { x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H / 2 }
    }
  }
  return best
}

function stepMobs(room: Room): void {
  for (const m of room.mobs.values()) {
    const target = nearestPlayer(room, m)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const acts = stepMob(m, SIM_DT, room.map, target)
      for (const _ of acts) resolveMobAttack(room, m)
    }
  }
}

function mobNet(m: MobState): MobNet {
  return {
    id: m.id, type: m.type,
    x: Math.round(m.x * 100) / 100,
    y: Math.round(m.y * 100) / 100,
    facing: m.facing, hp: m.hp, maxHp: m.maxHp,
    anim: m.anim, dead: m.dead,
  }
}

function projNet(pr: ProjectileState): ProjNet {
  return {
    id: pr.id, kind: pr.kind,
    x: Math.round(pr.x * 100) / 100,
    y: Math.round(pr.y * 100) / 100,
  }
}

const SAVE_EVERY_TICKS = 10 * TICK_RATE // 每 10 秒批量落盘一次

function flushDirty(room: Room): void {
  if (room.tick % SAVE_EVERY_TICKS !== 0) return
  for (const id of room.dirty) room.flushPlayer(id)
  room.dirty.clear()
}

function expireDrops(room: Room): void {
  for (const d of [...room.drops.values()]) {
    d.ttl -= TICK_DT
    if (d.ttl <= 0) room.drops.delete(d.id)
  }
}

function dropNet(d: DropState): DropNet {
  return { id: d.id, itemId: d.itemId, count: d.count, x: d.x, y: d.y }
}

function refillBudgets(room: Room): void {
  for (const c of room.clients.values()) {
    c.inputBudget = Math.min(MAX_INPUTS_PER_SEC, c.inputBudget + MAX_INPUTS_PER_SEC * TICK_DT)
    c.chatCooldown = c.chatCooldown > TICK_DT ? c.chatCooldown - TICK_DT : 0
  }
}

function playerNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: Math.round(p.x * 100) / 100,
    y: Math.round(p.y * 100) / 100,
    vx: Math.round(p.vx), vy: Math.round(p.vy),
    facing: p.facing, hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead,
    respawn: Math.round(p.respawn * 100) / 100,
  }
}

export function buildSnapshot(room: Room, clientId: string): ServerMsg {
  const me = room.players.get(clientId)!
  const c = room.clients.get(clientId)!
  const self: SelfNet = {
    exp: me.exp,
    expNext: expToNext(me.level),
    wuzhu: me.wuzhu,
    hasSkill: me.hasSkill,
    attackCd: me.attackCd,
    skillCd: me.skillCd,
    castRemain: me.castRemain,
    inventory: me.inventory,
  }
  return {
    t: 'snapshot',
    tick: room.tick,
    ackSeq: c.lastAckSeq,
    self,
    players: [...room.players.values()].map(playerNet),
    mobs: [...room.mobs.values()].map(mobNet),
    drops: [...room.drops.values()].map(dropNet),
    projectiles: [...room.projectiles.values()].map(projNet),
  }
}

export function runTick(room: Room): void {
  room.tick++
  refillBudgets(room)
  applyInputs(room)
  stepMobs(room)
  stepProjectiles(room)
  expireDrops(room)

  for (const [id, c] of room.clients) {
    if (!room.players.has(id)) continue
    c.send(buildSnapshot(room, id))
  }
  for (const ev of room.events) {
    room.broadcast({ t: 'event', ev })
  }
  // 广播之后才清空。放在 tick 开头清会丢掉 WS 回调里产生的事件——
  // handlePickup / handleUseItem 跑在两个 tick 之间，它们 push 的
  // learn / notice 会在广播前就被抹掉。
  room.events = []

  flushDirty(room)
}
