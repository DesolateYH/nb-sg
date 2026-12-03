import { RECONNECT_DELAYS_MS } from '../../shared/constants'
import { sanitizeInventory } from '../../shared/domain/player/inventorySanitize'
import { sanitizeHomestead } from '../../shared/domain/player/homesteadSanitize'
import { sanitizeStats } from '../../shared/stats'
import { sanitizeSelfFrame } from '../../shared/domain/player/selfSanitize'
import {
  CLOSE_SERVER_CLOSING, PROTOCOL_VERSION, errorRetry,
} from '../../shared/protocol'
import type { ClassId } from '../../shared/types'
import type { ClientMsg, GameEvent, PlayerNet, ServerMsg } from '../../shared/protocol'
import { IDLE_CHECK_MS, idleCheck } from './idleWatch'

export interface JoinArgs {
  nickname: string
  cls: ClassId
  token?: string
}

/**
 * 连接走到哪一步了。**「WebSocket 通了」和「角色恢复好了」是两件事**，
 * 这个类型存在的全部理由就是把它们分开：原来的实现一打开 socket 就把重试
 * 次数清零，于是「每次都握手成功、每次都入场失败」这种循环永远停不下来 ——
 * 次数在每一轮开头都被清回 0。
 *
 * 六个取值与方案第 4 节第 2 轮那张状态表一一对应：
 * - `dial`：连接中（socket 还没 open）
 * - `welcome`：已发 `join`，等 `welcome`
 * - `first`：已入场，等当前角色的第一个快照（首帧）
 * - `online`：在线
 * - `retry`：重试等待（退避计时中）
 * - `stopped`：终止（次数耗尽、不可重试的错误、或主动退出）
 */
export type ConnPhase = 'dial' | 'welcome' | 'first' | 'online' | 'retry' | 'stopped'

export interface ConnState {
  phase: ConnPhase
  /** 已经用掉的重试次数。**只有收到首帧才清零** */
  attempt: number
  /** 退避序列的长度，也就是最多重试几次 */
  maxAttempt: number
  /**
   * 这一轮是不是**玩家手动重开**的（点了「重试」）。
   *
   * 为什么单独要这个字段：`attempt` 在 `retry()` 里会清零（玩家重新起一轮，
   * 退避从头算），而遮罩原来用 `attempt === 0` 表示「第一次入场、画面本来就是
   * 空的、不用盖」。手动重试也被算成首次入场，于是玩家点了「重试」之后，
   * 「正在接回」的遮罩在整个重连途中闪没一次，等到失败才重新出现。
   * 「是不是首次入场」和「attempt 是不是 0」是两件事，得分开。
   */
  resumed: boolean
  /** 终止在哪个错误码上；不是因为服务端报错而停的就是 null */
  code: string | null
  /** 给玩家看的一句话（服务端的 `error.message` 或关闭原因），没有就是 null */
  message: string | null
}

export interface ConnHandlers {
  onWelcome(msg: Extract<ServerMsg, { t: 'welcome' }>): void
  onSnapshot(msg: Extract<ServerMsg, { t: 'snapshot' }>): void
  onChat(msg: Extract<ServerMsg, { t: 'chat' }>): void
  onEvents(msg: Extract<ServerMsg, { t: 'events' }>): void
  onError(msg: Extract<ServerMsg, { t: 'error' }>): void
  /** 状态变了。遮罩、提示、能不能操作全部从这一条派生，不另存一份 */
  onState(state: ConnState): void
}

/**
 * Connection 用到的 WebSocket 的那一小块面。**收窄成接口是为了能注入假时钟
 * 和假 socket 做单测** —— 状态机里全是「几秒之后、第几次、旧的那条」，
 * 拿真 WebSocket 和真定时器测的话，一条用例要跑几十秒还不稳定。
 */
export interface SocketLike {
  readonly readyState: number
  send(data: string): void
  close(code?: number, reason?: string): void
  addEventListener(type: string, cb: (ev: unknown) => void): void
}

/** `WebSocket.OPEN`。写成常量省得为一个数把 DOM 全局拖进单测 */
const SOCKET_OPEN = 1

/** 非 null 的对象。服务器消息里凡是「缺了就崩」的字段都先过这一关 */
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

/** 有限数。tick / ackSeq 毒成 NaN 会让时钟与和解一起坏掉 */
function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

export interface ConnDeps {
  now(): number
  setTimer(fn: () => void, ms: number): number
  clearTimer(id: number): void
  open(url: string): SocketLike
}

const BROWSER_DEPS: ConnDeps = {
  now: () => Date.now(),
  setTimer: (fn, ms) => window.setTimeout(fn, ms),
  clearTimer: (id) => window.clearTimeout(id),
  open: (url) => new WebSocket(url),
}

export function serverUrl(): string {
  if (import.meta.env.DEV) return 'ws://localhost:3000'
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  // 子路径部署时 WS 也必须带上同一个前缀。只写 location.host 的话，
  // 挂在 /sg/ 下的客户端会去连宿主站点的根路径，握手直接被别人的 nginx 吃掉。
  // BASE_URL 由 vite 的 base 注入，未配置时就是 '/'，行为与原来一致。
  return `${proto}://${location.host}${import.meta.env.BASE_URL}`
}

/** 重连时的凭据：优先用本机存着的那份，没有就用入场时带进来的 */
function credential(join: JoinArgs): string | undefined {
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage
    const stored = ls?.getItem('sg_token')
    // 空串是写坏了的存储值，不是「没有凭据」：原样带进 join 会被
    // `token ? {...} : {}` 当成空、发出一条没有 token 的入场请求，
    // 于是每次重连都建一个新角色，旧角色的进度再也找不回来。
    return stored && stored.length > 0 ? stored : join.token
  } catch {
    // 浏览器的存储权限可能在入场之后变化，不能因此中断连接的 open 回调。
    return join.token
  }
}

export class Connection {
  /**
   * 当前这条 socket。**是 public 的**：scripts/guide-check.mjs 直接
   * `conn.ws.close()` 造断线，那是浏览器里唯一能在不动服务端的前提下
   * 制造一次真实断线的办法。
   */
  ws: SocketLike | null = null

  private join: JoinArgs | null = null
  /** welcome 确认过的本次会话凭据；本机存储写不进去也要能重连原角色。 */
  private sessionToken: string | undefined
  private phase: ConnPhase = 'stopped'
  private attempt = 0
  /** 见 ConnState.resumed：手动重试的一轮不是首次入场 */
  private resumed = false
  private code: string | null = null
  private message: string | null = null
  /**
   * 本地代次。**每建一条连接、每拆一条连接都 +1**，所有回调都捕获自己那一代
   * 并在开头比一次。
   *
   * 反过来写（回调里直接用 `this`）会坏在这里：一条已经被我们拆掉的旧 socket，
   * 它的 `close` 事件是**异步**来的，可能落在新连接已经建好、甚至已经在线之后。
   * 那条闭包里的 `this.ws = null` + `scheduleRetry()` 会把刚刚活过来的新连接
   * 当场拆掉，然后再排一次重连 —— 表现是「网一抖就再也连不上，重试次数还一直涨」。
   * 迟到的消息和迟到的定时器是同一个问题。
   */
  private gen = 0
  private retryTimer: number | null = null
  private idleTimer: number | null = null
  /** 上一条服务器消息（或建连那一刻）的时刻 */
  private lastMsgAt = 0
  /**
   * 这一条连接上是不是已经收到过服务器消息。**maxGapMs 只记两条服务器消息
   * 之间的间隔**，建连/回包那一段不算 —— 见 maxGapMs 的说明。
   */
  private seenMsg = false
  /** 下一次失活检查预定在什么时候。用来算「这一轮自己迟到了多少」 */
  private idleDue = 0
  /** welcome 给的角色 id。首帧判定要看快照里有没有它 */
  private selfId = ''
  /**
   * 观测到的两条服务器消息之间的最大间隔（ms）。
   * 不参与任何判断，只给 scripts/reconnect-check.mjs 在**真浏览器里**复核
   * MSG_IDLE_MS 的取值 —— 期限是按本机回环量的，得有办法看看真页面上是多少。
   *
   * **只记两条服务器消息之间的间隔**：建连成功到第一条消息的那一段是握手
   * 与回包耗时，不是消息间隔。把它算进来的话，一次慢握手就能让这个数虚高到
   * 秒级，复核 MSG_IDLE_MS 时就会误判。
   */
  maxGapMs = 0

  constructor(
    private url: string,
    private handlers: ConnHandlers,
    private deps: ConnDeps = BROWSER_DEPS,
  ) {}

  /** 在线才算数：菜单、技能、拾取全部按它决定要不要理 */
  get online(): boolean {
    return this.phase === 'online'
  }

  get state(): ConnState {
    return {
      phase: this.phase,
      attempt: this.attempt,
      maxAttempt: RECONNECT_DELAYS_MS.length,
      resumed: this.resumed,
      code: this.code,
      message: this.message,
    }
  }

  /** 第一次入场。手动重试走 retry()，两者的区别只有「次数要不要清零」 */
  open(join: JoinArgs): void {
    this.clearRetry()
    this.teardown()
    this.join = join
    this.sessionToken = undefined
    this.attempt = 0
    this.resumed = false
    this.code = null
    this.message = null
    this.dial()
  }

  /**
   * 玩家点了「重试」。**只有手动操作才开启新一轮连接** —— 终止之后自动重试
   * 一次都不再发生（方案第 4 节第 2 轮那张表的最后一行）。
   * 次数清零：这是玩家重新起的一轮，不该只剩上一轮的残量。
   */
  retry(): void {
    if (this.phase !== 'stopped' || this.join === null) return
    this.attempt = 0
    // 遮罩据此区分「首次入场」与「手动重开的一轮」，见 ConnState.resumed
    this.resumed = true
    this.code = null
    this.message = null
    this.dial()
  }

  /**
   * 只发得出在线时的消息。**这道闸是「不重放断线期间的操作」的第一层**：
   * socket 打开到收到首帧之间有一段时间是通的，这期间放任菜单把买卖发出去，
   * 服务端会回一句 `NOT_JOINED` —— 而那是个不可重试的码，客户端会当场停掉
   * 自动重连。一次手滑点在重连的空档上，代价是整局都连不回去。
   */
  send(msg: ClientMsg): void {
    if (this.phase !== 'online') return
    this.sendRaw(msg)
  }

  /**
   * 主动退出。**可以重复调用**，清掉的是全部定时器而不只是重试那一个 ——
   * 漏掉失活检查那个的话，场景已经拆了它还在跑，回调里摸的是死对象。
   */
  close(): void {
    this.phase = 'stopped'
    this.clearRetry()
    this.teardown()
    // 不发 onState：这条路径上界面正在拆（场景 SHUTDOWN），
    // 这时候再画一层遮罩只会闪一下
  }

  // ---------- 状态迁移 ----------

  private dial(): void {
    this.gen++
    const gen = this.gen
    this.selfId = ''
    this.setPhase('dial')
    this.lastMsgAt = this.deps.now()
    this.seenMsg = false
    // maxGapMs 是「这一条连接上两条服务器消息之间的最大间隔」，只给
    // reconnect-check 复核本轮的消息节奏。上一轮观测值留着会把握手/重连的空档
    // 当成消息间隔报出去 —— 新的一轮从零开始
    this.maxGapMs = 0
    const ws = this.deps.open(this.url)
    this.ws = ws
    ws.addEventListener('open', () => {
      if (gen !== this.gen) return
      this.onOpen()
    })
    ws.addEventListener('message', (ev) => {
      if (gen !== this.gen) return
      this.onMessage(ev)
    })
    ws.addEventListener('close', (ev) => {
      if (gen !== this.gen) return
      this.onClose(ev)
    })
    // 'error' 不单独接：浏览器在 error 之后一定还会派发 close，
    // 两边都接就是同一次断开排两次重连
    this.armIdle(gen)
  }

  /** 表第一行：WebSocket 打开 → 发 join、等 welcome，**不清零重试次数** */
  private onOpen(): void {
    const j = this.join
    if (j === null) return
    this.lastMsgAt = this.deps.now()
    const token = this.sessionToken ?? credential(j)
    const sent = this.sendRaw({
      t: 'join', nickname: j.nickname, cls: j.cls, ver: PROTOCOL_VERSION,
      ...(token ? { token } : {}),
    })
    if (sent) this.setPhase('welcome')
  }

  private onMessage(ev: unknown): void {
    let parsed: unknown
    try {
      parsed = JSON.parse(String((ev as { data?: unknown }).data))
    } catch {
      return
    }
    // 非对象（含 JSON null）不是消息：直接读 msg.t 会抛错打断消息泵
    if (typeof parsed !== 'object' || parsed === null) return

    // **只有解析成功的报文才算「收到服务器消息」。** 这一记必须在解析之后：
    // 对面如果停止发有效快照、线路上却还在滴进乱码或 42 这种标量，提前记
    // lastMsgAt 会让失活判定永远看到 sinceLastMsg≈0，连接停在 online ——
    // 快照不再更新、画面冻在最后一帧，而本地预测仍在往 pending 里堆输入。
    // 能解析的对象一律算数（包括 t 不认识的消息）：前向兼容不该被失活判定掐断。
    const now = this.deps.now()
    // 第一条消息不算间隔：那是握手 + 回包，不是「两条服务器消息之间」
    if (this.seenMsg) {
      const gap = now - this.lastMsgAt
      if (gap > this.maxGapMs) this.maxGapMs = gap
    }
    this.seenMsg = true
    this.lastMsgAt = now
    const msg = parsed as ServerMsg
    switch (msg.t) {
      case 'welcome':
        // 表第二行：收到**合法** welcome 才往下走。形状不对就当没收到 ——
        // 少了 playerId 的话首帧判定永远不会成立，停在等待里比假装入场好
        if (this.phase !== 'welcome') return
        if (typeof msg.playerId !== 'string' || msg.playerId.length === 0) return
        if (typeof msg.token !== 'string' || msg.token.length === 0) return
        this.sessionToken = msg.token
        this.selfId = msg.playerId
        this.setPhase('first')
        // 清旧输入、插值与时钟在 GameScene 那一侧，见它的 onWelcome
        this.handlers.onWelcome(msg)
        return
      case 'snapshot': {
        if (this.phase !== 'first' && this.phase !== 'online') return
        // 形状校验同 welcome：缺字段就当没收到，不判首帧也不往上交。
        // **场景那一侧对这些字段是无条件解引用 / 遍历的**（applySnapshot 的
        // netToState、for (const f of latestFields)），漏一个就是一整帧崩在
        // WS 消息回调里 —— 崩了之后连接还活着、画面永远停在那儿。
        if (!isRecord(msg.self)
          || !Array.isArray(msg.players) || !Array.isArray(msg.mobs)
          || !Array.isArray(msg.projectiles) || !Array.isArray(msg.fields)
          || !Array.isArray(msg.drops) || !Array.isArray(msg.gathered)
          || !isFiniteNumber(msg.tick) || !isFiniteNumber(msg.ackSeq)) return
        // 六个数组里混进空项时都要跳过：场景对它们一律无条件解引用 / 遍历，
        // 只守 players 会让 mobs/drops/projectiles/fields 里的 null 崩在同一帧。
        // 记录还必须有非空字符串 id：渲染与插值都按 id 建 Map，缺 id 的
        // 坏记录会一起挤到 undefined/'' 那个键上，把合法实体顶掉。
        const keepRecords = <T>(xs: T[]): T[] => xs.filter((x): x is T => {
          if (!isRecord(x)) return false
          const id = (x as Record<string, unknown>).id
          return typeof id === 'string' && id.length > 0
        })
        const players = keepRecords(msg.players)
        const mobs = keepRecords(msg.mobs)
        const drops = keepRecords(msg.drops)
        const projectiles = keepRecords(msg.projectiles)
        const fields = keepRecords(msg.fields)
        // 空 id 不对应任何采集点，却会在客户端的 Set 里多占一个键
        const gathered = msg.gathered.filter((g): g is string =>
          typeof g === 'string' && g.length > 0)
        // self 里那几个会被场景/reconcile 直接展开或 map 的数组同样要守门：
        // [...self.visited]、self.inventory.map、[...self.skillCds] 遇到 null
        // 会当场抛错，崩在 WS 回调里、让整帧停住。与上面的 keepRecords 同一口径：
        // 坏项归零而不是丢掉整帧 —— 其余字段仍然有用，丢帧只会让画面多卡一拍。
        const self = msg.self
        const safeSelf: typeof self = {
          ...self,
          visited: Array.isArray(self.visited) ? self.visited : [],
          // 队友 id 会被地图/HUD 当键和下标用，非字符串会在查表时静默失配
          party: Array.isArray(self.party)
            ? self.party.filter((id): id is string => typeof id === 'string') : [],
          // 邀请/切磋 id 会被拿去和 playerId 比较、当 Map 键；非字符串
          // 会静默失配，统一收敛回「没有」。
          invitedBy: typeof self.invitedBy === 'string' ? self.invitedBy : null,
          duelFoe: typeof self.duelFoe === 'string' ? self.duelFoe : null,
          duelInvitedBy: typeof self.duelInvitedBy === 'string' ? self.duelInvitedBy : null,
          // 战绩里的负数 / 小数 / NaN 在入口就收敛，和存档恢复共用一份口径。
          // visited 不在这里按 id 过滤：滚动发布时新服务端可能带来本客户端
          // 还不认识的驿站，原样保留才不会把它的「已踏勘」标记丢掉。
          stats: sanitizeStats(self.stats),
          // 坏槽位（原型键 itemId / 非整数 count / 货币格 / 超格数）在交给
          // 场景之前就清掉，和存档恢复共用同一个净化口径。整帧不丢：
          // 其余字段仍然有用，只把背包这一列收敛成合法槽位。
          inventory: sanitizeInventory(self.inventory),
          // 家园布局同样是外部输入：重叠 / 超地块 / 原型键 id 在入口就丢掉，
          // 与存档恢复共用 sanitizeHomestead 同一条口径
          homestead: sanitizeHomestead(self.homestead),
          // exp / expNext / wuzhu / attackCd / castRemain / skillCds 同样会被
          // Reconciler 逐字段抄进本地基准；坏值在这里收敛，整帧仍照常上送。
          ...sanitizeSelfFrame(self),
        }
        // 表第三行：收到**当前角色**的快照才算进入在线。只看「收到快照」是不够的——
        // 刚建连那几帧里服务端可能还没把我加进世界，那时候的快照里没有我，
        // 本地预测没有可对齐的权威位置，恢复输入就是让人在原地凭空走
        if (this.phase === 'first' && players.some((p) => p.id === this.selfId)) {
          this.attempt = 0
          this.setPhase('online')
        }
        this.handlers.onSnapshot({
          ...msg, self: safeSelf, players, mobs, drops, projectiles, fields, gathered,
        })
        return
      }
      case 'chat':
        // 聊天与事件都要等首帧：它们要按 myId 分「是不是我」、要按本地预测的
        // 位置画飘字，而那两样在首帧之前还没建立起来
        // text / nickname 直接进 Phaser Text，非字符串会画成 [object Object]
        if (this.phase === 'online' && typeof msg.text === 'string'
          && typeof msg.nickname === 'string' && typeof msg.playerId === 'string') {
          this.handlers.onChat(msg)
        }
        return
      case 'events':
        // evs 缺失时场景的 for-of 会崩，同 snapshot 的处理。
        // 元素也要过一遍：场景对 evs 逐条 showEvent(ev)，第一条就读 ev.type，
        // 混进 null / 42 / 字符串会在 WS 回调里抛错，整批事件连同后面几条全丢。
        // 与 snapshot 的 keepRecords 同一口径：剔掉坏项，合法事件照常按序上送。
        if (this.phase === 'online' && Array.isArray(msg.evs)) {
          const evs = msg.evs.filter((e): e is GameEvent =>
            isRecord(e) && typeof (e as { type?: unknown }).type === 'string')
          this.handlers.onEvents({ ...msg, evs })
        }
        return
      case 'error': {
        // 与 welcome / snapshot 同一口径：错误帧也是外部输入。code / message
        // 运行时可能不是字符串（坏服务端、被中间人改过的帧），而 message 直接
        // 进了界面提示、code 直接进重试分类表 —— 先把它们收窄成字符串。
        const code = typeof msg.code === 'string' ? msg.code : 'INTERNAL_ERROR'
        const message = typeof msg.message === 'string'
          ? msg.message : '服务器返回了无法识别的错误'
        const safe = { ...msg, code, message }
        this.handlers.onError(safe)
        // **重试分类只认 shared/protocol.ts 的 errorRetry**，客户端不再抄一份
        // 码表 —— 抄一份就一定会在加新码时漏掉一处
        if (errorRetry(code) === 'stop') this.stop(code, message)
        else this.lostConnection(message)
        return
      }
    }
  }

  /** 表第四行的一支：连接被关了（临时断网、服务端重启、服务端拒绝后断开） */
  private onClose(ev: unknown): void {
    const code = (ev as { code?: number }).code
    this.lostConnection(
      code === CLOSE_SERVER_CLOSING ? '服务器正在重启，稍后自动接回' : null,
    )
  }

  /** 表第四行：清理本次连接，按退避序列有限重试 */
  private lostConnection(message: string | null): void {
    if (this.phase === 'stopped') return
    this.teardown()
    this.scheduleRetry(message)
  }

  /** 表第五行：不可重试的错误 —— 终止自动重试，把原因交给界面 */
  private stop(code: string | null, message: string | null): void {
    this.teardown()
    this.code = code
    this.message = message
    this.setPhase('stopped')
  }

  private scheduleRetry(message: string | null): void {
    this.message = message
    if (this.attempt >= RECONNECT_DELAYS_MS.length) {
      // 表第六行：次数耗尽 → 终止。**角色凭据一个字都不动**，
      // 玩家点「重试」还是同一个角色
      this.code = null
      this.setPhase('stopped')
      return
    }
    const delay = RECONNECT_DELAYS_MS[this.attempt]
    this.attempt++
    this.setPhase('retry')
    const gen = this.gen
    this.retryTimer = this.deps.setTimer(() => {
      this.retryTimer = null
      if (gen !== this.gen) return
      this.dial()
    }, delay)
  }

  // ---------- 失活 ----------

  private armIdle(gen: number): void {
    this.idleDue = this.deps.now() + IDLE_CHECK_MS
    this.idleTimer = this.deps.setTimer(() => {
      this.idleTimer = null
      if (gen !== this.gen) return
      this.checkIdle(gen)
    }, IDLE_CHECK_MS)
  }

  private checkIdle(gen: number): void {
    const now = this.deps.now()
    const verdict = idleCheck({
      sinceLastMsgMs: now - this.lastMsgAt,
      lateMs: now - this.idleDue,
    })
    if (verdict === 'inactive') {
      this.lostConnection('连接没有反应')
      return
    }
    // 自己被节流 / 冻住过：这一段不作数，计时从现在重新起
    if (verdict === 'recount') this.lastMsgAt = now
    this.armIdle(gen)
  }

  // ---------- 内部 ----------

  private sendRaw(msg: ClientMsg): boolean {
    const ws = this.ws
    if (ws && ws.readyState === SOCKET_OPEN) {
      try {
        ws.send(JSON.stringify(msg))
        return true
      } catch {
        // 发送失败与 close 是同一条丢失连接路径，不重放无法确认送达的操作。
      }
    }
    this.lostConnection('连接发送失败')
    return false
  }

  /** 把本次连接拆干净：作废这一代、停掉它的计时器、关掉 socket */
  private teardown(): void {
    this.gen++
    if (this.idleTimer !== null) {
      this.deps.clearTimer(this.idleTimer)
      this.idleTimer = null
    }
    const ws = this.ws
    this.ws = null
    ws?.close()
  }

  private clearRetry(): void {
    if (this.retryTimer === null) return
    this.deps.clearTimer(this.retryTimer)
    this.retryTimer = null
  }

  private setPhase(phase: ConnPhase): void {
    this.phase = phase
    if (phase === 'online') {
      this.code = null
      this.message = null
    }
    this.handlers.onState(this.state)
  }
}
