import { ROOM_CAPACITY } from '../../shared/constants'
import type { SavedProfile } from '../../shared/domain/player/profile'
import type { ProfileRepository } from '../domain/profileRepository'

/** 一份存档和它属于哪个角色凭据 */
export interface TokenedProfile {
  token: string
  profile: SavedProfile
}

/**
 * 按连接期的 playerId 取凭据与**当前**存档内容；人已经离开房间就返回 null。
 *
 * 在线那一侧只记 playerId 而不记一份快照，是因为落盘要的是「落盘那一刻的
 * 状态」：`markDirty` 在每次击杀、每次拾取时都会调用，那里复制一份存档
 * 等于每秒复制几十次，而其中只有十秒一次的那一份会被写进库。
 */
export type OnlineProfileLookup = (playerId: string) => TokenedProfile | null

/** 一轮保存的结果。`ok` 是「这一轮结束时一条都不剩」，不是「写成功过几条」 */
export interface SaveResult {
  ok: boolean
  /** 这一轮真正写进库的条数 */
  saved: number
  /** 仍在等待保存的条数（在线 + 离线） */
  pending: number
}

/** 重登时恢复出来的那份存档，以及它到底有没有写进库 */
export interface RecoveredProfile {
  profile: SavedProfile
  /**
   * true 表示这份数据还躺在离线待保存表里、从没写进库。接管它的在线连接
   * 必须重新登记一条待保存记录，否则它就再没人管了。
   */
  unsaved: boolean
}

/**
 * 离线待保存的条数上限。
 *
 * 一条存档最坏情形（8 格背包全满、三件装备、四带驿站全踏勘）实测
 * JSON 622 字节，取 1KB 算。上限取 200 条 ≈ 200KB，对那台还剩 800MB 的
 * VPS 可以忽略；同时必须**大于 ROOM_CAPACITY**：到上限后拒的是新入场，
 * 已经在线的 20 个人还得能正常退场，每人再占一条。
 * 所以最坏驻留是 200 + 20 条，仍在同一个量级。
 */
export const OFFLINE_PENDING_MAX = 10 * ROOM_CAPACITY

export interface SaveCoordinatorArgs {
  online: OnlineProfileLookup
  /** 不给仓储就是「这个房间不存档」 —— 绝大多数单测里的 Room 走这条 */
  repo?: ProfileRepository | null
  offlinePendingMax?: number
}

/**
 * 保存协调。**在线与离线的待保存记录归同一个对象管。**
 *
 * 分成两个对象管过不去这一关：一个人断线、存档还没写进库、他立刻用同一个
 * token 重登 —— 这一刻同一份数据同时是「离线待保存」和「在线在玩」。两侧各
 * 记一份的话，离线那份会在他玩了十分钟之后被某一轮重试写回库里，十分钟的
 * 进度被一份旧快照覆盖掉。归一个对象管，重登时就能把那条记录**摘走**交给
 * 新连接，旧快照从此不存在。
 *
 * 另一条是重试：写盘失败必须留着数据。原来的写法把异常吞掉、批量保存之后
 * 无条件清空待保存集合，于是磁盘满了一次，那一批人的进度就永久消失了 ——
 * 而且因为集合被清空，就算磁盘马上恢复，没有新操作就不会再试第二次。
 */
export class SaveCoordinator {
  private readonly online: OnlineProfileLookup
  private readonly offlineMax: number
  private repo: ProfileRepository | null
  /** 在线待保存：连接期的 playerId。内容落盘时按 online 现取 */
  private readonly dirty = new Set<string>()
  /** 离线待保存：角色凭据 → 那个人离场时的存档。按凭据而不是 playerId 记，
   * 因为 playerId 随连接消失，而重登要按凭据找回这份数据 */
  private readonly offline = new Map<string, SavedProfile>()
  /** 停机中：`retire` 只收档不写库，见 beginShutdown */
  private shuttingDown = false
  /** 两类记录轮流获得下一次写入机会，预算用完后下一轮接着轮转 */
  private preferOffline = false

  constructor(args: SaveCoordinatorArgs) {
    this.online = args.online
    this.repo = args.repo ?? null
    this.offlineMax = args.offlinePendingMax ?? OFFLINE_PENDING_MAX
  }

  /** 这个角色的存档内容有变化，等下一个周期落盘 */
  markDirty(playerId: string): void {
    // 没有仓储的房间不存档，也就没有「待保存」这件事。不挡的话单测里的
    // Room 会一路把每次击杀的 id 攒进集合，且永远清不掉
    if (!this.repo) return
    this.dirty.add(playerId)
  }

  /** 还有多少条没写进库。日志与故障报告用 */
  pendingCount(): number {
    return this.dirty.size + this.offline.size
  }

  /**
   * 离线待保存堆到上限了。库长期不可写时，`join` 据此拒绝新入场 ——
   * 不拒的话这张表会一直长，而里面每一条都是还没保住的玩家进度，
   * 既不能丢也写不出去。
   */
  offlineFull(): boolean {
    return this.offline.size >= this.offlineMax
  }

  /**
   * 人要走了：把最终存档从在线那一侧摘下来，按凭据挂成离线待保存，并立刻
   * 试写一次。
   *
   * **立刻试的那一次是原来「断线即落盘」的延续。** 只挂进表里等下一个批量
   * 周期的话，断线与落盘之间那十秒会在进程被杀时整段丢掉。区别只在于：
   * 这一次失败不再等于数据没了，记录留在表里，下个周期和停机那一轮还会试。
   */
  retire(playerId: string): void {
    // 在线那条记录到此为止，它的内容变成了下面这条离线记录
    this.dirty.delete(playerId)
    if (!this.repo) return
    const rec = this.online(playerId)
    if (!rec) return
    this.offline.set(rec.token, rec.profile)
    // 停机时**只收档，不在这里写**。理由是时间：库不可写时一次 save 要等满
    // better-sqlite3 的 busy 超时（默认 5 秒），而停机要把在线的人一个一个
    // 请出房间 —— 满房 20 人就是 100 秒，远超部署那边 10 秒的宽限期，
    // 于是进程被 SIGKILL，连一条都没存上。那正是这一轮要防的事故。
    // 交给停机流程里那个带截止时间的重试循环统一写，见 server/index.ts
    if (this.shuttingDown) return
    const err = this.write(rec.token, rec.profile)
    if (err === null) this.offline.delete(rec.token)
    else this.report(err)
  }

  /**
   * 进入停机：此后 `retire` 只把存档收进待保存表，不再逐个立刻写库。
   *
   * **和 `detach()` 不是一回事。** 这一条只改「谁负责写」，待保存的数据还在、
   * 还会被 `flush()` 写出去；`detach()` 是关库前彻底断开仓储，之后连
   * `flush()` 都不再写。停机流程先调这个，最后才调那个。
   */
  beginShutdown(): void {
    this.shuttingDown = true
  }

  /**
   * 按凭据找回一份存档，供重登恢复。
   *
   * **待保存那一份优先。** 库里存的是上一次成功落盘的进度，断线那次没写进去
   * 的话直接 load 就是让玩家回退 —— 他打完一张悬赏、断线、马上重登，悬赏
   * 白打。找到待保存那份就顺手摘掉：它接下来由重登的这条在线连接负责，
   * 留在表里就会在新进度之后再写一次旧快照。
   */
  recover(token: string): RecoveredProfile | null {
    const parked = this.offline.get(token)
    if (parked) return { profile: parked, unsaved: true }
    const loaded = this.repo?.load(token) ?? null
    return loaded ? { profile: loaded, unsaved: false } : null
  }

  /**
   * 入场成功之后才摘掉那条离线记录。
   *
   * recover 曾经顺手删掉它，可重登路径在 recover 之后还要建角色、恢复存档、
   * 登记连接；任何一步抛错都会走到 reject，而那份**从没写进库的进度**已经
   * 没了。现在它一直留在表里，直到新连接真正接管才提交删除。
   */
  commitRecovery(token: string | undefined): void {
    if (token !== undefined) this.offline.delete(token)
  }

  /**
   * 试着把所有待保存记录写进库。**只有成功的那一条才被清掉。**
   * 周期保存与停机收尾都走这一条路，不存在第二份清理规则。
   *
   * `budgetMs` 是这一轮**最多花多久**。给它的理由是 `save` 是同步调用：
   * 库被别的写者占着时，一条 `save` 要等满 SQLite 的 busy 超时才抛出来
   * （见 server/persistence.ts 把它调到 200ms 的说明）。而这一轮跑在 20Hz 的
   * tick 里，一轮拖多久，整个世界就停多久。健康时一轮满房 20 条实测约 1ms，
   * 所以这个预算平时根本碰不到；只有库真的锁住时它才生效，把「世界卡住」
   * 换成「这一轮少写几条、下一轮接着写」—— 而记录留着重试正是本轮加的东西。
   * 已经开始的那一条不会被打断（同步调用没法中途放弃），所以实际耗时最多
   * 超出预算一个 busy 超时。
   */
  flush(opts: { budgetMs?: number } = {}): SaveResult {
    if (!this.repo) return { ok: true, saved: 0, pending: 0 }
    let saved = 0
    let firstErr: unknown = null
    let last = Date.now()
    let elapsed = 0
    // 非有限预算（调用方从坏时钟算出 NaN）不能被当成「没有预算」：
    // 那会一轮同步写光所有待保存记录，正是 budget 要防的世界卡顿。
    // 当 0 处理：本轮不写，记录留着下一轮再试。
    let budget = opts.budgetMs
    if (budget !== undefined && !Number.isFinite(budget)) budget = 0
    const spent = (): boolean => {
      if (budget === undefined) return false
      const now = Date.now()
      // 只对**正向前进**的时间计费。NTP 校时把 Date.now() 拨回去时，
      // now - started 会变成负数，旧口径会以为预算永远花不完，于是一轮
      // 存档把全部待保存记录同步写进库 —— 那正是 budget 要防的世界卡顿。
      // 已经走过的时间不能倒流，与 ConnectionWatch.stamp、AttemptLimiter.take
      // 处理时钟回拨的口径一致。
      elapsed += Math.max(0, now - last)
      last = now
      return elapsed >= budget
    }

    const online = [...this.dirty]
    const offline = [...this.offline]
    let onlineAt = 0
    let offlineAt = 0
    while (onlineAt < online.length || offlineAt < offline.length) {
      if (offlineAt < offline.length && (this.preferOffline || onlineAt === online.length)) {
        if (spent()) break
        const [token, profile] = offline[offlineAt++]
        const err = this.write(token, profile)
        this.preferOffline = false
        if (err === null) {
          this.offline.delete(token)
          saved += 1
        } else {
          // 同步写入结束后才把失败项移到队尾，避免它每轮耗完预算、挡住后面的存档。
          this.offline.delete(token)
          this.offline.set(token, profile)
          if (firstErr === null) firstErr = err
        }
        continue
      }

      const playerId = online[onlineAt++]
      const rec = this.online(playerId)
      if (!rec) {
        // 人已经不在房间里了，这条在线记录没有内容可写。留着的话待保存数
        // 永远清不掉，停机那一轮会一直报「还有 N 条没存上」。
        // 这一步不写库，所以放在预算判断之前 —— 它不花时间，却能让待保存数收敛
        this.dirty.delete(playerId)
        continue
      }
      if (spent()) break
      const err = this.write(rec.token, rec.profile)
      this.preferOffline = true
      if (err === null) {
        this.dirty.delete(playerId)
        saved += 1
      } else {
        this.dirty.delete(playerId)
        this.dirty.add(playerId)
        if (firstErr === null) firstErr = err
      }
    }

    if (firstErr !== null) this.report(firstErr)
    const pending = this.pendingCount()
    return { ok: pending === 0, saved, pending }
  }

  /**
   * 摘掉仓储。停机时在关库**之前**调用：socket 的 close 事件是异步派发的，
   * 那些迟到的回调会走 removePlayer → retire，撞上一个已经关闭的数据库连接。
   * 摘掉之后它们变成 no-op。
   */
  detach(): void {
    this.repo = null
  }

  /** 写一条。成功返回 null，失败返回那个异常 —— 调用方据此决定留不留记录 */
  private write(token: string, profile: SavedProfile): unknown {
    try {
      this.repo?.save(token, profile)
      return null
    } catch (err) {
      return err
    }
  }

  /** 失败原因与待保存数量都要有。**角色凭据一个字都不能进日志** */
  private report(err: unknown): void {
    console.error(
      `[存档] 写入失败，还有 ${this.pendingCount()} 条等待保存：`, err,
    )
  }
}
