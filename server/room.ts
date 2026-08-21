import { CLASSES } from '../shared/classes'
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
  const c = CLASSES[cls]
  return {
    id,
    nickname,
    cls,
    x: map.spawnX,
    y: map.spawnY,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: c.maxHp,
    maxHp: c.maxHp,
    atk: c.atk,
    level: 1,
    exp: 0,
    wuzhu: 0,
    hasSkill: false,
    inventory: [],
    moveTarget: null,
    path: [],
    moveDir: null,
    targetId: null,
    castTarget: null,
    attackCd: 0,
    skillCd: 0,
    stun: 0,
    slow: 0,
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
  /**
   * 己方再生（仙术士 真元入体）。**只存在服务端**——hp 本来就是完全权威的
   * （Reconciler 里 base.hp = net.hp），客户端不预测治疗，所以没必要进
   * shared 层也没必要进协议，涨血直接跟着快照来。
   */
  regens = new Map<string, {
    /** 剩余 tick 数。**用整数 tick 计数而不是秒**：秒会累加浮点误差，
     *  跑满一个间隔时余量是 1e-15 而不是 0，整整漏掉一跳 */
    ticksLeft: number
    /** 距下一跳还有几个 tick */
    ticksToPulse: number
    /** 每跳的间隔（tick 数），到点后重置用 */
    intervalTicks: number
    amount: number
  }>()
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
    this.regens.delete(id)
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
        hp: p.hp, hasSkill: p.hasSkill, wuzhu: p.wuzhu, inventory: p.inventory,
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
