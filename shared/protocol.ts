import { CHAT_MAX_LEN, INVENTORY_SLOTS, NICKNAME_MAX } from './constants'
import { isClassId } from './classes'
import type {
  AnimName, ClassId, Facing, Input, InventorySlot, ItemId, MobType, ProjKind,
} from './types'

// ---------- 客户端 → 服务器 ----------

export type ClientMsg =
  | { t: 'join'; token?: string; nickname: string; cls: ClassId }
  | { t: 'input'; inputs: Input[] }
  | { t: 'chat'; text: string }
  | { t: 'pickup'; dropId: string }
  | { t: 'useItem'; slot: number }

// ---------- 服务器 → 客户端 ----------

/** 所有玩家可见的公开字段 */
export interface PlayerNet {
  id: string
  nickname: string
  cls: ClassId
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  hp: number
  maxHp: number
  level: number
  anim: AnimName
  stun: number
  slow: number
  dead: boolean
  /** 死亡时的复活倒计时（秒）；活着时为 0。客户端据此显示「Ns 后复活」 */
  respawn: number
}

/** 只发给玩家自己的私有字段 */
export interface SelfNet {
  exp: number
  expNext: number
  wuzhu: number
  hasSkill: boolean
  attackCd: number
  skillCd: number
  castRemain: number
  inventory: InventorySlot[]
}

export interface MobNet {
  id: string
  type: MobType
  x: number
  y: number
  facing: Facing
  hp: number
  maxHp: number
  anim: AnimName
  dead: boolean
}

export interface DropNet {
  id: string
  itemId: ItemId
  count: number
  x: number
  y: number
}

export interface ProjNet {
  id: string
  kind: ProjKind
  x: number
  y: number
}

/**
 * 一次出招。客户端据此播特效——特效几何一律由 `CLASSES[cls]` 的 AttackSpec 现算，
 * 所以这里只带「谁、用哪招、在哪、朝哪」，不带半径之类的数值。
 * x / y 是玩家包围盒左上角，与 PlayerNet.x/y 同一坐标系，可直接喂给 meleeBoxOf。
 * ground_aoe 的蓄气段不发事件（蓄气中 anim 为 'cast'，客户端自己画预警圈），
 * 这个事件只在真正落地判定的那一刻发出。
 */
export interface CastEvent {
  type: 'cast'
  playerId: string
  cls: ClassId
  which: 'attack' | 'skill'
  x: number
  y: number
  facing: Facing
}

export type GameEvent =
  | { type: 'damage'; targetKind: 'mob' | 'player'; targetId: string; amount: number; x: number; y: number }
  | { type: 'heal'; targetId: string; amount: number; x: number; y: number }
  | { type: 'levelup'; playerId: string; level: number }
  | { type: 'death'; kind: 'mob' | 'player'; id: string }
  | { type: 'learn'; playerId: string; skillName: string }
  | { type: 'notice'; playerId: string; text: string }
  | { type: 'drop'; dropId: string; itemId: ItemId; x: number; y: number }
  | CastEvent

export type ServerMsg =
  | { t: 'welcome'; playerId: string; token: string; mapId: string; tickRate: number }
  | {
      t: 'snapshot'
      tick: number
      ackSeq: number
      self: SelfNet
      players: PlayerNet[]
      mobs: MobNet[]
      drops: DropNet[]
      projectiles: ProjNet[]
    }
  | { t: 'chat'; playerId: string; nickname: string; text: string }
  | { t: 'event'; ev: GameEvent }
  | { t: 'error'; code: string; message: string }

// ---------- 校验 ----------

const NICKNAME_RE = new RegExp(`^[\\u4e00-\\u9fa5A-Za-z0-9_]{1,${NICKNAME_MAX}}$`)
const CONTROL_RE = /[\u0000-\u001f\u007f]/g
const MAX_INPUTS_PER_MSG = 60

export function validNickname(s: unknown): s is string {
  return typeof s === 'string' && NICKNAME_RE.test(s)
}

export function sanitizeChat(s: string): string {
  return s
    .replace(CONTROL_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CHAT_MAX_LEN)
}

function isBool(v: unknown): v is boolean {
  return typeof v === 'boolean'
}

function parseInput(v: unknown): Input | null {
  if (typeof v !== 'object' || v === null) return null
  const o = v as Record<string, unknown>
  if (!Number.isInteger(o.seq) || (o.seq as number) < 0) return null
  if (!isBool(o.left) || !isBool(o.right) || !isBool(o.jump) || !isBool(o.attack) || !isBool(o.skill)) return null
  return {
    seq: o.seq as number,
    left: o.left,
    right: o.right,
    jump: o.jump,
    attack: o.attack,
    skill: o.skill,
  }
}

/**
 * 把一条原始 WS 文本解析成受信任的 ClientMsg。
 * 任何不符合形状的输入一律返回 null —— 调用方据此丢弃或断连。
 */
export function parseClientMsg(raw: string): ClientMsg | null {
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>

  switch (o.t) {
    case 'join': {
      if (!validNickname(o.nickname)) return null
      if (!isClassId(o.cls)) return null
      const msg: ClientMsg = { t: 'join', nickname: o.nickname, cls: o.cls }
      if (typeof o.token === 'string' && o.token.length > 0 && o.token.length <= 64) {
        return { ...msg, token: o.token }
      }
      return msg
    }
    case 'input': {
      if (!Array.isArray(o.inputs)) return null
      if (o.inputs.length === 0 || o.inputs.length > MAX_INPUTS_PER_MSG) return null
      const inputs: Input[] = []
      for (const item of o.inputs) {
        const parsed = parseInput(item)
        if (!parsed) return null
        inputs.push(parsed)
      }
      return { t: 'input', inputs }
    }
    case 'chat': {
      if (typeof o.text !== 'string') return null
      const text = sanitizeChat(o.text)
      if (text.length === 0) return null
      return { t: 'chat', text }
    }
    case 'pickup': {
      if (typeof o.dropId !== 'string' || o.dropId.length === 0 || o.dropId.length > 64) return null
      return { t: 'pickup', dropId: o.dropId }
    }
    case 'useItem': {
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= INVENTORY_SLOTS) return null
      return { t: 'useItem', slot }
    }
    default:
      return null
  }
}
