import { CLASSES, castTimeOf } from '../shared/classes'
import {
  MAX_INPUTS_PER_SEC, SIM_DT, SUBSTEPS_PER_TICK, TICK_DT, expToNext,
} from '../shared/constants'
import { stepPlayer } from '../shared/sim'
import type { PlayerNet, SelfNet, ServerMsg } from '../shared/protocol'
import type { Input, PlayerState } from '../shared/types'
import type { ClientCtx, Room } from './room'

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

function applyInputs(room: Room): void {
  for (const [id, p] of room.players) {
    const c = room.clients.get(id)
    if (!c) continue
    const cfg = CLASSES[p.cls]
    const cast = castTimeOf(p.cls)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const input = nextInput(c)
      stepPlayer(p, input, SIM_DT, room.map, cfg.speed, cfg.attackCd, cfg.skillCd, cast)
      // Task 10 起在这里消费 stepPlayer 返回的 SimAction，生成命中盒
    }
  }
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
    mobs: [],        // Task 9 填充
    drops: [],       // Task 14 填充
    projectiles: [], // Task 11 填充
  }
}

export function runTick(room: Room): void {
  room.tick++
  room.events = []
  refillBudgets(room)
  applyInputs(room)

  for (const [id, c] of room.clients) {
    if (!room.players.has(id)) continue
    c.send(buildSnapshot(room, id))
  }
  for (const ev of room.events) {
    room.broadcast({ t: 'event', ev })
  }
}
