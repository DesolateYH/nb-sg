import { CLASSES, maxHpFor } from '../shared/classes'
import { emptyEquipped } from '../shared/equip'
import { BAJUN_EAST, type MapDef } from '../shared/map'
import { ROOM_CAPACITY } from '../shared/constants'
import { PARTY_MAX } from '../shared/party'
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

  /**
   * 队伍。key 是队伍 id，值是成员的玩家 id（含队长，队长是第一个）。
   * **不进存档**：成员是连接级的玩家 id，重连后就不存在了，见 shared/party.ts。
   */
  parties = new Map<string, string[]>()
  /** playerId → 队伍 id。反查表，分账时每次击杀都要查一次 */
  private partyIdOf = new Map<string, string>()
  /** 待处理的邀请：被邀请者 id → 队伍 id。一个人同时只留最后一封 */
  invites = new Map<string, string>()
  private partySeq = 0

  store: Store | null = null
  /** 存档内容有变化、等待落盘的玩家 */
  dirty = new Set<string>()

  private projSeq = 0
  private dropSeq = 0
  private fieldSeq = 0

  /** 某人的队伍成员（含自己）。没组队时返回只有自己那一个 */
  partyOf(playerId: string): string[] {
    const pid = this.partyIdOf.get(playerId)
    const members = pid ? this.parties.get(pid) : undefined
    return members ? [...members] : [playerId]
  }

  /** 在不在队里（真的有队友，不是只有自己） */
  inParty(playerId: string): boolean {
    return this.partyIdOf.has(playerId)
  }

  /**
   * 把 joiner 拉进 host 的队。host 没队就现建一个。
   * 返回 false 表示满员——上限判在这里，调用方只管报提示。
   */
  joinParty(hostId: string, joinerId: string): boolean {
    let pid = this.partyIdOf.get(hostId)
    if (pid === undefined) {
      this.partySeq += 1
      pid = `party${this.partySeq}`
      this.parties.set(pid, [hostId])
      this.partyIdOf.set(hostId, pid)
    }
    const members = this.parties.get(pid)!
    if (members.length >= PARTY_MAX) return false
    members.push(joinerId)
    this.partyIdOf.set(joinerId, pid)
    return true
  }

  /**
   * 退队。**队里只剩一个人时整支解散**——留一个单人队等于给「没组队」
   * 造了第二种表示，分账与 UI 都要各判一次。
   */
  leaveParty(playerId: string): void {
    const pid = this.partyIdOf.get(playerId)
    if (pid === undefined) return
    this.partyIdOf.delete(playerId)
    const members = (this.parties.get(pid) ?? []).filter((id) => id !== playerId)
    if (members.length <= 1) {
      for (const id of members) this.partyIdOf.delete(id)
      this.parties.delete(pid)
      return
    }
    this.parties.set(pid, members)
  }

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
    // 断线的人自动退队。不退的话经验会一直分给一个已经不在的人
    this.leaveParty(id)
    this.invites.delete(id)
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
