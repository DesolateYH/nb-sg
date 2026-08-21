import { CHAT_MAX_LEN, INVENTORY_SLOTS, NICKNAME_MAX } from './constants'
import { isClassId } from './classes'
import type {
  AnimName, ClassId, Command, Facing, Input, InventorySlot, ItemId, MobType,
  ProjKind, Waypoint,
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
  /**
   * 锁定的普攻目标与移动落点。只发给本人——别人不需要知道我在追谁。
   * 重连时客户端靠 moveTarget 重算 path（path 本身是派生状态，不进协议）。
   */
  targetId: string | null
  moveTarget: Waypoint | null
  /**
   * 摇杆方向的权威值（0..255 整数，松手为 null）。
   *
   * **必须进协议**，和 targetId / moveTarget 是同一个原因：和解的重放基准
   * 是 clonePlayer(当前状态) 建的，里面的 moveDir 是「现在」而不是 ackSeq
   * 那一刻。若 pending 里前几个子步 cmd 为 null、之后才按下摇杆，重放会拿着
   * 当前方向把那几步空跑出位移，而权威侧那几步根本没动，纠偏距离就不再是 0。
   * 回归用例在 tests/reconciler.movedir.test.ts。
   */
  moveDir: number | null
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

/** 阵法。客户端只需要位置与半径就能把圈画对，伤害与倒计时是服务端的事 */
export interface FieldNet {
  id: string
  x: number
  y: number
  radius: number
}

export interface ProjNet {
  id: string
  kind: ProjKind
  x: number
  y: number
}

/**
 * 一次出招。客户端据此播特效——特效几何一律由 `CLASSES[cls]` 的 AttackSpec 现算，
 * 所以这里只带「谁、用哪招、在哪、朝哪、落点」，不带半径之类的数值。
 * x / y 是玩家**圆心**（横版时代是包围盒左上角），与 PlayerNet.x/y 同一坐标系。
 * facing 是弧度。tx / ty 只有 ground_aoe 用得上——落点由玩家点击决定，
 * 客户端不能再从 facing 反推。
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
  tx?: number
  ty?: number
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
      fields: FieldNet[]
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

/** 有限数字才收。字符串、NaN、Infinity 一律拒——它们会把寻路和位置一起毒掉 */
function finiteNum(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}

function parseCommand(v: unknown): Command | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  switch (o.type) {
    case 'moveTo': {
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      if (x === null || y === null) return null
      return { type: 'moveTo', x, y }
    }
    case 'attackTarget': {
      if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null
      return { type: 'attackTarget', id: o.id }
    }
    case 'cast': {
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      // 只给一半坐标当作不带落点，不算非法——无蓄气技能本来就不需要落点
      if (x === null || y === null) return { type: 'cast' }
      return { type: 'cast', x, y }
    }
    case 'stop':
      return { type: 'stop' }
    case 'moveDir': {
      // 只收 0..255 的整数。浮点方向会让两端的 cos/sin 对不上，
      // 越界值会让 dirVector 算出不在单位圆上的向量。
      // Number.isInteger 已经把 NaN / Infinity / 字符串 / null / 对象全挡了，
      // 所以这里不用再过 finiteNum。
      if (!Number.isInteger(o.dir)) return null
      const dir = o.dir as number
      if (dir < 0 || dir > 255) return null
      return { type: 'moveDir', dir }
    }
    default:
      return null
  }
}

function parseInput(v: unknown): Input | null {
  if (typeof v !== 'object' || v === null) return null
  const o = v as Record<string, unknown>
  if (!Number.isInteger(o.seq) || (o.seq as number) < 0) return null
  const seq = o.seq as number
  // 绝大多数子步没有命令，缺字段与显式 null 等价
  if (o.cmd === null || o.cmd === undefined) return { seq, cmd: null }
  const cmd = parseCommand(o.cmd)
  if (!cmd) return null
  return { seq, cmd }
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
