import { CLASSES, maxHpFor } from '../shared/classes'
import { emptyEquipped } from '../shared/equip'
import { BAJUN_EAST, type MapDef } from '../shared/map'
import { ROOM_CAPACITY } from '../shared/constants'
import { PARTY_MAX } from '../shared/party'
import { HOME_STATION } from '../shared/waystation'
import type { DuelState } from '../shared/duel'
import { STATUSES } from '../shared/status'
import { emptyStats } from '../shared/stats'
import { profileOf } from '../shared/domain/player/profile'
import { spawnFromMap } from '../shared/domain/player/reloginPosition'
import type { GameEvent, ServerMsg } from '../shared/protocol'
import type {
  ClassId, DropState, FieldState, Input, MobState, PlayerState, ProjectileState,
} from '../shared/types'
import type { ProfileRepository } from './domain/profileRepository'
import { SaveCoordinator } from './application/saveCoordinator'

export interface ClientCtx {
  id: string
  token: string
  send(msg: ServerMsg): void
  /**
   * 发一条**已经序列化好**的消息。广播用：同一条 JSON 发给二十个人，
   * 没有理由 stringify 二十遍。逐客户端不同的消息（welcome / snapshot / error）
   * 仍然走 send。
   */
  sendRaw(json: string): void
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
  /**
   * 本次冷却窗口里是否已经提示过「说话太快」。可选是为了兼容只手搭 ctx 的单测。
   * 没有它的话，冷却期间每条被拦的聊天都会推一条 notice 广播给全房 ——
   * 刷屏者一条消息换全房 N 条事件，是现成的放大入口。
   */
  chatWarnedAt?: number
  /** 非输入类动作消息的配额；可选以兼容手搭 ctx 的单测 */
  actionBudget?: number
}

export function newPlayer(
  id: string, nickname: string, cls: ClassId, map: MapDef,
): PlayerState {
  const maxHp = maxHpFor(cls, 1)
  // 入场落点走领域守门：地图里的出生点一旦坏掉（NaN / 越界 / 抛错 getter），
  // 不能让一个坐标非有限的角色进到快照与寻路里。正常地图逐位不变。
  const spawn = spawnFromMap(map)
  return {
    id,
    nickname,
    cls,
    x: spawn.x,
    y: spawn.y,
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
    // 玩家一出生就站在中心村，那一座不用再「走到」
    visited: [HOME_STATION],
    // 家园从空地开始
    homestead: { buildings: [], expansions: 0 },
    stats: emptyStats(),
    combat: 0,
    regenAcc: 0,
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

export interface RoomArgs {
  /** 角色存档仓储。不给就是「这个房间不存档」—— 单测里的 Room 都走这条 */
  repo?: ProfileRepository | null
  /** 离线待保存条数上限，见 SaveCoordinator 的 OFFLINE_PENDING_MAX */
  offlinePendingMax?: number
}

export class Room {
  readonly map: MapDef = BAJUN_EAST
  /**
   * 正在冷却的采集点：id → 还剩几秒长回来。
   * **只记冷却中的那几处**，长着的一处都不记 —— 四十四处里绝大多数时候都长着，
   * 记「长着的」等于把一张静态表抄进运行时状态
   */
  readonly gatherCd = new Map<string, number>()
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

  /**
   * 进行中的切磋。**双方各存一份**（key 各自的 playerId），这样
   * 「我在和谁切磋」是一次查表，而不是每次遍历整张表找配对。
   */
  duels = new Map<string, DuelState>()
  /** 待处理的切磋请求：被请求者 id → 发起者 id */
  duelInvites = new Map<string, string>()

  /**
   * 保存协调：在线与离线的待保存记录都归它。
   *
   * 房间持有它而不是反过来，是为了让 `markDirty` 的调用点（combatResolve
   * 里那四处）保持原样 —— 它们只知道「这个人的存档变了」，不该知道协调者。
   * 方案第 10 轮会把待保存队列整个移出房间领域对象，那是一次单独的迁移。
   */
  readonly saves: SaveCoordinator

  private projSeq = 0
  private dropSeq = 0
  private fieldSeq = 0

  constructor(args: RoomArgs = {}) {
    this.saves = new SaveCoordinator({
      repo: args.repo ?? null,
      offlinePendingMax: args.offlinePendingMax,
      // 现取而不是先存一份：落盘要的是落盘那一刻的状态，见 OnlineProfileLookup
      online: (playerId) => {
        const p = this.players.get(playerId)
        const c = this.clients.get(playerId)
        return p && c ? { token: c.token, profile: profileOf(p) } : null
      },
    })
  }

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
   * 返回 false 表示自身入队、joiner 已有队伍或满员；拒绝时不改变现有队伍。
   */
  joinParty(hostId: string, joinerId: string): boolean {
    if (hostId === joinerId || this.partyIdOf.has(joinerId)) return false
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

  /**
   * 逐人推送的全局播报。`notice` 事件带 `playerId`，客户端只显示发给自己的那条，
   * 所以要让所有人看见一句话，就得给在场的每个人各推一条（见 protocol.ts）。
   */
  noticeAll(text: string): void {
    for (const id of this.players.keys()) {
      this.events.push({ type: 'notice', playerId: id, text })
    }
  }

  /** 我在和谁切磋。没有就是 null */
  duelOf(playerId: string): DuelState | null {
    return this.duels.get(playerId) ?? null
  }

  /** 入场或离线时撤掉此人收到、发出的邀战，旧请求不能在下一场继续使用 */
  clearDuelInvites(playerId: string): void {
    this.duelInvites.delete(playerId)
    for (const [targetId, fromId] of this.duelInvites) {
      if (fromId === playerId) this.duelInvites.delete(targetId)
    }
  }

  /**
   * 结束一场切磋，**把双方的血还原到开打那一刻**。
   *
   * 还原到「开打那一刻」而不是满血：满血的话残血的人拉个人切磋一下就回满了，
   * 那等于一瓶免费的金创药。还要夹回 maxHp —— 开打时穿着甲、打完脱了的话
   * hp0 会超过当前上限。
   */
  endDuel(playerId: string): string[] {
    const d = this.duels.get(playerId)
    if (!d) return []
    const ids = [playerId, d.foeId]
    for (const id of ids) {
      const state = this.duels.get(id)
      this.duels.delete(id)
      const p = this.players.get(id)
      // **已经死了的不还原。** 切磋里被怪打死的人正躺在地上等复活，
      // 把血改回开打那一刻会让他带着一管正血看「已死亡」—— 快照里
      // dead=true 而 hp>0，客户端画出来的是一具满血的尸体。
      // 复活那条路自己会回满（见 shared/sim.ts 的死亡分支），不用这里管。
      if (p && state && !p.dead) p.hp = Math.min(state.hp0, p.maxHp)
      // 切磋里挂上的中毒 / 减速不该带出场外（未知 id 保留：判据与 applyDispel 同式）
      if (p) p.statuses = p.statuses.filter((s) => {
        if (!s || typeof s.id !== 'string'
          || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) return true
        return !STATUSES[s.id].harmful
      })
      // 血量与异常都变了，却可能没有任何击杀/拾取事件来触发 markDirty：
      // 这时若进程被杀，重登读回的是开打前的残血。登记为下一轮待保存。
      this.markDirty(id)
    }
    // 对射的在途弹丸属于这一场；留下会在双方立即重新邀战后打进下一场。
    // 只收双方发向对手的弹丸，打怪和其他玩家的弹丸继续飞。
    for (const [projId, pr] of this.projectiles) {
      if ((pr.ownerId === playerId && pr.targetId === d.foeId)
        || (pr.ownerId === d.foeId && pr.targetId === playerId)) {
        this.projectiles.delete(projId)
      }
    }
    // 收手、超时、死亡、断线都走这一个收场口。全场播报放在这里，
    // 既不会漏掉某一种结束方式，也不会在调用方各处重复发一遍
    this.noticeAll('切磋结束')
    return ids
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

  /**
   * 重登时把上一次连接留下的掉落认回新 playerId。
   *
   * 断线时 ownerId 被清成 null（见 removePlayer），光清不够：autoPickup
   * 对无主掉落直接跳过，玩家重登后只会看见自己的战利品还躺在地上。
   * token 是跨连接稳定的凭据（同 token 才认得是同一个角色），
   * 据此把 ownerId 重新指到新 id，下一 tick 的自动拾取就能照常替他收走。
   * 无主但**没有**记 token 的掉落（DoT 击杀）不动，仍是谁手动捡都行。
   */
  reclaimDrops(playerId: string, token: string): void {
    for (const d of this.drops.values()) {
      if (d.ownerToken === token) d.ownerId = playerId
    }
  }

  markDirty(playerId: string): void {
    this.saves.markDirty(playerId)
  }

  /**
   * 人离场。**顺序就是这个方法的全部内容。**
   *
   * 先结束切磋、再取存档：反过来的话，一场被打到 3 血的切磋中途断线，
   * 存进档的就是那个 3 —— 而切磋的规矩是「打不死人，结束后回到开打时的血」，
   * 那 3 血从来不是他真正的血量。队伍同理，断的人不退队的话经验会一直
   * 分给一个已经不在的人。
   *
   * 取档放在从 `players` 里删掉**之前**：retire 要按 playerId 去查
   * 这个人的凭据与当前状态，删了就查不到了。
   */
  removePlayer(id: string): void {
    this.endDuel(id)
    this.leaveParty(id)
    this.invites.delete(id)
    this.clearDuelInvites(id)
    // 自己发出去、还没被接受的邀请也要收掉。只删 key 的话，被邀请者那边
    // 还留着一封指向已经离场的人 —— 界面上是个幽灵，点接受又静默失败。
    for (const [targetId, hostId] of this.invites) {
      if (hostId === id) this.invites.delete(targetId)
    }
    /**
     * 他留下的阵法与在途弹丸一起收走。人已经不在房间里了，留着的话：
     * 阵法会继续替他打怪（击杀归属写着一个已经不存在的 playerId，
     * 经验与悬赏都记不到任何人头上，掉出来的东西 ownerId 也是个幽灵，
     * 谁也自动捡不走），弹丸也会继续把伤害算在他头上。
     * 只收「他拥有的」这一侧；别人射向他的弹丸 `projectileCanHit` 命中不了
     * 任何怪，自己飞出射程就没了。
     */
    for (const [fieldId, f] of this.fields) {
      if (f.ownerId === id) this.fields.delete(fieldId)
    }
    for (const [projId, pr] of this.projectiles) {
      if (pr.ownerId === id) this.projectiles.delete(projId)
    }
    /**
     * 掉落上的 ownerId 也是连接期的 playerId：人一走，这个 id 再也不会有人用。
     * 重登拿到的是新 playerId，autoPickup 只认 ownerId 本人或队友（见 loop.ts），
     * 留着就成了一件谁也自动捡不走、又一直占着地的东西。
     *
     * 清成无主只是第一步：那件东西并不会因此自动回到玩家包里 —— autoPickup
     * 对 `!ownerId` 直接 continue（见 loop.ts）。所以同时记下他的凭据 token，
     * 重登时用 reclaimDrops 认回新 playerId，自动拾取才真的接得上。
     * 凭据是跨连接稳定的身份，ownerId 不是。
     */
    const token = this.clients.get(id)?.token
    for (const d of this.drops.values()) {
      if (d.ownerId !== id) continue
      d.ownerToken = token ?? null
      d.ownerId = null
    }
    this.saves.retire(id)
    this.players.delete(id)
    this.clients.delete(id)
  }

  /** 全房间同一条消息。**只序列化一次** —— 见 ClientCtx.sendRaw */
  broadcast(msg: ServerMsg): void {
    const json = JSON.stringify(msg)
    for (const c of this.clients.values()) {
      // 一条连接的 send 竞态抛错不能打断循环：否则排在它后面的所有人都收不到
      // 这一 tick 的事件，而那条坏连接自己会在 close/error 回调里被清掉。
      try {
        c.sendRaw(json)
      } catch (err) {
        console.error('[net] 广播给单个客户端失败，已跳过：', err)
      }
    }
  }
}
