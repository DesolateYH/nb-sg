import { CLASSES, maxHpFor } from '../shared/classes'
import { emptyEquipped } from '../shared/equip'
import { BAJUN_EAST, type MapDef } from '../shared/map'
import { ROOM_CAPACITY } from '../shared/constants'
import type { GameEvent, ServerMsg } from '../shared/protocol'
import type {
  ClassId, DropState, FieldState, Input, MobState, PlayerState, ProjectileState,
} from '../shared/types'
import type { Store } from './persistence'

export interface ClientCtx {
  id: string
  token: string
  send(msg: ServerMsg): void
  /** 待应用的输入，按 seq 递增。每子步取一条，seq 与子步 1:1 */
  inputQueue: Input[]
  /** 收下过的最大 seq，用于去重 */
  lastSeqAccepted: number
  /** 已应用到模拟的最大 seq，回给客户端做和解 */
  lastAckSeq: number
  /** 输入配额，每 tick 按 MAX_INPUTS_PER_SEC 回充 */
  inputBudget: number
  /** 非空命令的配额，每 tick 按 MAX_CMDS_PER_SEC 回充。超限只抹 cmd，不丢子步 */
  cmdBudget: number
  /** 聊天冷却剩余秒数 */
  chatCooldown: number
}

export function newPlayer(
  id: string, nickname: string, cls: ClassId, map: MapDef,
): PlayerState {
  const maxHp = maxHpFor(cls, 1)
  return {
    id,
    nickname,
    cls,
    x: map.spawnX,
    y: map.spawnY,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: maxHp,
    maxHp,
    level: 1,
    exp: 0,
    wuzhu: 0,
    inventory: [],
    equipped: emptyEquipped(),
    bounty: null,
    moveTarget: null,
    path: [],
    targetId: null,
    castTarget: null,
    castSlot: -1,
    attackCd: 0,
    // 一槽一个计时器。职业不会变，所以长度也不会变
    skillCds: CLASSES[cls].moves.map(() => 0),
    statuses: [],
    castRemain: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
  }
}

export class Room {
  readonly map: MapDef = BAJUN_EAST
  tick = 0
  players = new Map<string, PlayerState>()
  clients = new Map<string, ClientCtx>()
  mobs = new Map<string, MobState>()
  drops = new Map<string, DropState>()
  projectiles = new Map<string, ProjectileState>()
  /** 阵法。官方规则「召唤其他阵法会让该阵法消失」，所以按 ownerId 至多一个 */
  fields = new Map<string, FieldState>()
  // regens 侧表删掉了。它的理由（hp 完全权威、客户端不预测治疗，所以不必进协议）
  // 是对的，但代价是客户端**完全看不到「再生」这个状态**，只能看到血在跳着涨。
  // 现在再生是 PlayerState.statuses 里的一条：状态标记进协议给 UI 用，
  // 回血仍由服务端算（applyPlayerStatusTick）。
  // 那条「用整数 tick 计数而不是秒」的教训继承在 shared/status.ts 的 EPS 容差里。
  /** 本 tick 产生的事件，广播后清空 */
  events: GameEvent[] = []

  store: Store | null = null
  /** 存档内容有变化、等待落盘的玩家 */
  dirty = new Set<string>()

  private projSeq = 0
  private dropSeq = 0
  private fieldSeq = 0

  nextFieldId(): string {
    this.fieldSeq += 1
    return `f${this.fieldSeq}`
  }

  nextProjId(): string {
    this.projSeq += 1
    return `pr${this.projSeq}`
  }

  nextDropId(): string {
    this.dropSeq += 1
    return `d${this.dropSeq}`
  }

  isFull(): boolean {
    return this.players.size >= ROOM_CAPACITY
  }

  addPlayer(p: PlayerState, ctx: ClientCtx): void {
    this.players.set(p.id, p)
    this.clients.set(p.id, ctx)
  }

  markDirty(playerId: string): void {
    this.dirty.add(playerId)
  }

  removePlayer(id: string): void {
    this.flushPlayer(id)
    this.players.delete(id)
    this.clients.delete(id)
    this.dirty.delete(id)
  }

  flushPlayer(id: string): void {
    const p = this.players.get(id)
    const c = this.clients.get(id)
    if (!p || !c || !this.store) return
    try {
      this.store.save(c.token, {
        nickname: p.nickname, cls: p.cls, level: p.level, exp: p.exp,
        hp: p.hp, wuzhu: p.wuzhu, inventory: p.inventory,
        equipped: p.equipped,
        bounty: p.bounty,
      })
    } catch (err) {
      // 写盘失败不中断游戏，内存状态保留，下个周期重试
      console.error('存档写入失败', err)
    }
  }

  broadcast(msg: ServerMsg): void {
    for (const c of this.clients.values()) c.send(msg)
  }
}
