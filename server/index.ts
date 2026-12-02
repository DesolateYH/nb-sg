import http from 'node:http'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import express from 'express'
import { WebSocketServer, type WebSocket } from 'ws'
import {
  CONNECTION_SWEEP_MS, CONNECT_BURST, CONNECT_PER_SEC,
  JOIN_ATTEMPT_BURST, JOIN_ATTEMPT_PER_SEC, TICK_DT, WS_MAX_PAYLOAD_BYTES,
} from '../shared/constants'
import { CLOSE_SERVER_CLOSING } from '../shared/protocol'
import { runTick } from './loop'
import { startupAudit } from './application/startupAudit'
import { attachConnection } from './net'
import { Store } from './persistence'
import { Room } from './room'
import { spawnAllMobs } from './spawner'
import type { ProfileRepository } from './domain/profileRepository'
import {
  AttemptLimiter, type AttemptLimiterArgs, type ConnectionLimits,
} from './infrastructure/attemptLimiter'
import { ConnectionWatch, type ConnectionWatchArgs } from './infrastructure/connectionWatch'
import { clientAddress, parseTrustedProxies } from './infrastructure/clientAddress'

/** 连接期限加上扫描周期。后者单独一项：它不是期限，是「多久看一眼」 */
export interface ConnectionOptions extends ConnectionWatchArgs {
  sweepMs?: number
}

/** 停机的结果。`ok` 为假意味着有存档没能写进库，数量在 `unsaved` 里 */
export interface ShutdownResult {
  ok: boolean
  unsaved: number
}

export interface ServerHandle {
  port: number
  room: Room
  close(): Promise<ShutdownResult>
}

/**
 * 停机时留给保存的时间。
 *
 * 上限是部署那侧定的：deploy/docker-compose.yml 没有写 stop_grace_period，
 * 走 Compose 的默认值 10 秒 —— `docker stop` 先发 SIGTERM，10 秒后无条件
 * SIGKILL，而 SIGKILL 落下时进程没有任何收尾机会。所以这个数必须明显小于
 * 10 秒，还要留出关连接、关库的时间。取 7 秒：按 500ms 一轮算，磁盘临时
 * 不可写（别的进程占着锁之类）能重试十几次，又不会拖到被强杀。
 * 哪天在 compose 里写了 stop_grace_period，这个数要跟着改，
 * 否则宽限期的后半段白等。
 */
const SAVE_DEADLINE_MS = 7_000
/** 两次重试之间等多久。写一条存档是微秒级，这个间隔纯粹是给外部故障留恢复时间 */
const SAVE_RETRY_MS = 500
/**
 * 停机时发完关闭帧后，等客户端回握手的时长。
 *
 * 只等一个来回：关闭帧本身必须发出去（客户端靠它分辨「服务器重启」与被拒绝），
 * 但等到 ws 自己的 closeTimeout（30 秒）就超了部署那边 10 秒的宽限期。
 * 100ms 对一条几十字节的帧在任何真实链路上都够，剩下的由 `terminate()` 兜底。
 */
const CLOSE_HANDSHAKE_MS = 100

export interface StartOptions {
  /**
   * 存档仓储。不给就按 `dbPath` 开 SQLite。
   * 只有测试会传 —— 注入一个「save 永远抛异常」的替身，才验得出
   * 「失败之后下一周期还会再试」和「持续失败的停机返回失败结果」。
   */
  repo?: ProfileRepository
  saveDeadlineMs?: number
  offlinePendingMax?: number
  /**
   * 连接期限（入场、失活、慢连接）与扫描周期。只有测试会传 ——
   * 真实期限是十秒到半分钟级，一条用例等不起那么久。默认值见 shared/constants.ts。
   */
  connection?: ConnectionOptions
  /**
   * 两道频率闸的阈值。同样只有测试会传：默认桶是按「同一出口地址下 20 个
   * 合法玩家」定的，要验「超限之后回 TOO_MANY_ATTEMPTS」得先把桶调小，
   * 否则一条用例要真的建四十条连接
   */
  connectLimit?: AttemptLimiterArgs
  joinLimit?: AttemptLimiterArgs
  /**
   * 前置代理的地址清单，逗号分隔。**默认空 = 谁都不信**，也就是按 socket
   * 那一端的直连地址限流。只有直连地址落在这份清单里，才会去读
   * `X-Real-IP` / `X-Forwarded-For` —— 理由见 infrastructure/clientAddress.ts。
   *
   * 线上要填 nginx 容器在 market_default 网络里的地址（见 deploy/market.conf）。
   * 不填也能跑，代价是所有玩家共用同一个建连桶。
   */
  trustedProxies?: string
}

export async function startServer(
  port = 3000, dbPath = 'sg.db', opts: StartOptions = {},
): Promise<ServerHandle> {
  const app = express()
  const here = path.dirname(fileURLToPath(import.meta.url))
  // Vite 产物；未 build 时该目录不存在，express.static 会直接 404，不影响 WS
  app.use(express.static(path.resolve(here, '../dist/client')))

  /**
   * 仓储**第一个**建出来，在 httpServer / wss 之前。
   *
   * `new Store(dbPath)` 会做建表与补列，磁盘路径不可写、文件损坏时它是会抛的。
   * 放在 httpServer 之后的话，那次抛掷底下已经挂着一个 httpServer 和它的
   * ws 监听 —— 而回收它们的 try/catch 只包着 listen，半初始化状态就漏了出去
   * （DEFERRED.md 里「Store 构造本身抛错时的半初始化状态」就是这条）。
   * 建在最前面，失败时一样资源都没有，连清理代码都不用多写。
   *
   * Room 要在构造时就拿到它，协调者里没有「事后换一个仓储」这条路 ——
   * 停机时的 detach 是单向的。
   */
  const store = opts.repo ? null : new Store(dbPath)

  const httpServer = http.createServer(app)
  /**
   * **必须开 permessage-deflate。** 线上那台 VPS 的公网上行只有 ~78 KB/s
   * （量过两次：1.34MB 的 bundle 要 17~19 秒），而一个客户端在 20Hz 下的
   * 快照流就是 86 KB/s —— 一个人就把整条上行占满，人一多快照开始排队，
   * 于是「世界每秒只更新两次」，插值算出来的运动全是瞬移。
   *
   * 快照是高度重复的 JSON（同一批键名、同一批 id 每 50ms 重来一遍），
   * 而 deflate 默认开着**上下文接管**（跨消息共用字典），所以重复的那部分
   * 几乎不占字节 —— 这一条比任何手写的字段裁剪都划算，而且协议一个字不用改。
   *
   * 参数的取舍：
   * - `level: 3` —— 压缩比与 CPU 的折中。快照本来就好压，再高的档位换不回什么。
   * - **不设 `serverNoContextTakeover`**。ws 文档的示例把它设成 true 来省内存，
   *   但那正好关掉跨消息字典 —— 我们要的收益全在那儿。代价是每条连接约 300KB
   *   的滑动窗口，20 人满房 6MB，那台机器还剩 800MB。
   * - `threshold: 256` —— 比这更小的消息（event 批、chat）压了反而更大。
   * - zlib 走 libuv 线程池，不占事件循环，所以 tick 不会因为压缩而变慢。
   */
  const wss = new WebSocketServer({
    server: httpServer,
    perMessageDeflate: {
      zlibDeflateOptions: { level: 3 },
      threshold: 256,
    },
    // 帧层的硬顶。ws 的默认值是 100MB —— 一条那么大的帧会先在内存里拼完整
    // 再被丢掉，而这台机器只剩 800MB。见 shared/constants.ts 那一段
    maxPayload: WS_MAX_PAYLOAD_BYTES,
  })
  const room = new Room({
    repo: opts.repo ?? store,
    offlinePendingMax: opts.offlinePendingMax,
  })
  spawnAllMobs(room)

  const trustedProxies = parseTrustedProxies(opts.trustedProxies)
  const limits: ConnectionLimits = {
    connects: new AttemptLimiter(
      opts.connectLimit ?? { burst: CONNECT_BURST, perSec: CONNECT_PER_SEC },
    ),
    joins: new AttemptLimiter(
      opts.joinLimit ?? { burst: JOIN_ATTEMPT_BURST, perSec: JOIN_ATTEMPT_PER_SEC },
    ),
  }
  const watch = new ConnectionWatch(opts.connection)

  // 具名而不是内联箭头：停机第一步要把它摘下来，摘不掉就没法「停止接受新入场」
  const onConnection = (ws: WebSocket, req: http.IncomingMessage): void => {
    // 地址在这一步定下来。**只有这里拿得到那次升级请求的头**，
    // 而信不信那些头取决于直连地址是不是已配置的代理
    attachConnection(room, ws, {
      address: clientAddress({
        socketAddress: req.socket.remoteAddress, headers: req.headers, trustedProxies,
      }),
      limits,
      watch,
    })
  }
  wss.on('connection', onConnection)

  const timer = setInterval(() => runTick(room), TICK_DT * 1000)
  /**
   * 连接扫描。**和游戏 tick 分开的第二个定时器**：tick 是 20Hz 的世界推进，
   * 把探活挂进去等于每秒给每个人发 20 次 ping，而 ws 的 pong 是连接级事件，
   * 和房间里的玩家本来就不是一一对应。
   *
   * 限流表的清理也挂在这里 —— 那张表每见过一个新地址就多一条，
   * 不清的话它只增不减。
   */
  const sweepTimer = setInterval(() => {
    watch.sweep()
    limits.connects.prune()
    limits.joins.prune()
  }, opts.connection?.sweepMs ?? CONNECTION_SWEEP_MS)

  /**
   * listen 失败（最典型的是端口已经被上一个实例占着）**必须让 Promise 落地**。
   * 旧写法只等 `listening`：`error` 事件没人接，Node 把它当未捕获异常直接
   * 抛出进程，而 Promise 永远不 settle —— 调用方既拿不到错误，listen 之前
   * 建好的库和两个定时器也没人回收。两个事件都接，谁先来算谁。
   */
  try {
    await new Promise<void>((resolve, reject) => {
      const onError = (err: Error): void => {
        httpServer.off('listening', onListening)
        httpServer.off('error', onError)
        wss.off('error', onError)
        reject(err)
      }
      const onListening = (): void => {
        httpServer.off('error', onError)
        wss.off('error', onError)
        resolve()
      }
      httpServer.once('error', onError)
      /**
       * **`wss` 上也得接一个。** new WebSocketServer({ server }) 会把 httpServer
       * 的 'error' 原样再 emit 到自己身上（见 ws 的 addListeners），而它自己
       * 没有监听者时 Node 照样当未捕获异常抛出 —— 那个监听器先于我们的执行，
       * 只接 httpServer 根本轮不到 reject。
       */
      wss.once('error', onError)
      httpServer.once('listening', onListening)
      httpServer.listen(port)
    })
  } catch (err) {
    // 这次调用在 listen 之前建的东西全在这里回收：定时器不清会把进程钉在
    // 事件循环上，库不关则一直占着文件。`store` 只在本调用自己开库时才非空，
    // 注入的 `opts.repo` 归调用方管，不能在这里关
    clearInterval(timer)
    clearInterval(sweepTimer)
    wss.close()
    store?.close()
    httpServer.close()
    throw err
  }
  const addr = httpServer.address()
  const actualPort = typeof addr === 'object' && addr !== null ? addr.port : port

  const deadlineMs = opts.saveDeadlineMs ?? SAVE_DEADLINE_MS

  /**
   * 幂等停机流程。SIGTERM、SIGINT 与主动 `close()` 全走这一条，
   * 五步的顺序每一步都有它防的事故：
   *
   * 1. 停止监听新连接，摘掉 connection 监听（不再有人能入场），并把已连上的
   *    连接**暂停收包** —— 少了后者，第 3 步取下存档到第 4 步真正写进库之间
   *    的那些 await 里还会有人买东西、接悬赏，写进去的是一份已经过期的快照。
   * 2. 停 tick。
   * 3. 完成切磋清理并收集存档。走的就是断线那条路（removePlayer 先结束切磋
   *    再取档），所以停服时存下的是切磋前的血，不是场上那个临时值。
   * 4. 在截止时间内反复试。
   * 5. 关连接与库。**先把仓储从协调者上摘掉**：socket 的 close 事件是异步
   *    派发的，那些迟到的回调会走 removePlayer → retire，撞上一个已经关闭的
   *    数据库连接。摘掉之后它们变成 no-op。
   */
  const runShutdown = async (): Promise<ShutdownResult> => {
    wss.off('connection', onConnection)
    // 先停止监听，不能在等待保存重试的窗口里继续完成新连接的握手。
    // 关闭回调要等现有连接结束，因此保留 Promise，到最后掐断连接之后再等它。
    const httpClosed = new Promise<void>((done) => httpServer.close(() => done()))
    for (const client of wss.clients) client.pause()

    clearInterval(timer)
    // **停机时新加的定时器也必须停。** 少了这一行，`close()` 之后
    // setInterval 还挂在事件循环上，进程退不出去；而且它还会继续给正在
    // 被关的连接发 ping、把已经 pause 掉的连接判成失活
    clearInterval(sweepTimer)

    // 截止时间在**任何一次写库之前**就定下来，而且请人出房间之前先把协调者
    // 切到「只收档」—— 两条都是为了让 deadlineMs 真的管得住整个窗口。
    // 少了后者，removePlayer 会为每个在线玩家立刻写一次库，库不可写时
    // 每次等满 better-sqlite3 的 busy 超时（默认 5 秒），满房 20 人 100 秒，
    // 期限还没开始算就已经超出部署那边 10 秒的宽限期了
    const deadline = Date.now() + deadlineMs
    room.saves.beginShutdown()
    for (const id of [...room.players.keys()]) room.removePlayer(id)

    // 每一轮都把「到期限还剩多久」当预算交给 flush：一轮里的 save 是同步的，
    // 不给预算的话单独一轮就能把整个期限花光甚至超出去（20 条 × busy 超时）
    let res = room.saves.flush({ budgetMs: deadline - Date.now() })
    while (!res.ok && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, Math.min(SAVE_RETRY_MS, deadline - Date.now())))
      res = room.saves.flush({ budgetMs: deadline - Date.now() })
    }
    if (!res.ok) {
      console.error(`[停机] 截止时间到，仍有 ${res.pending} 条存档没能写进库`)
    }

    room.saves.detach()
    /**
     * 发一条**带关闭码**的关闭帧，再收尾。
     *
     * 直接 `terminate()` 的话客户端只看到 1006（异常断开），
     * `client/net/Connection.ts` 因此走不进 `CLOSE_SERVER_CLOSING` 那一支 ——
     * 界面显示的是泛泛的「连接已断开」，而不是「服务器正在重启，稍后自动接回」。
     * 那个码是 shared/protocol.ts 里专为「服务器主动关闭」留的，定义了就得用上
     * （W1-T1 第 4 轮留的遗留风险就是这条）。
     *
     * 两条不能省的细节：
     * - **先 `resume()`。** 这些连接在停机一开始就 `pause()` 了（不让收尾期间
     *   还有消息改状态），不恢复就读不到客户端回的关闭帧，握手会一直挂着。
     *   恢复是安全的：所有玩家在第 3 步就已经 `removePlayer`，此后到达的消息
     *   在 `handleMessage` 里查不到 `room.clients`，直接返回。
     * - **等一小会儿再 `terminate()`。** 关闭帧刚写进 socket 缓冲，立刻 destroy
     *   可能把它丢掉；等一个来回让 TCP 发出去。等太久也不行 ——
     *   部署宽限期只有 10 秒，而 ws 的 closeTimeout 是 30 秒，全等就是被 SIGKILL。
     */
    for (const client of wss.clients) {
      client.resume()
      client.close(CLOSE_SERVER_CLOSING, '服务器正在重启，请稍后再进')
    }
    await new Promise((r) => setTimeout(r, CLOSE_HANDSHAKE_MS))
    // 回不来的（对端已经死了、或者网络断在半路）直接掐掉，不能挂在握手上等
    for (const client of wss.clients) client.terminate()
    wss.close()
    // 现有 HTTP 请求也不能无限拖住 close 的回调；监听已停止，不会再接入新连接。
    httpServer.closeAllConnections()
    await httpClosed
    store?.close()
    return { ok: res.ok, unsaved: res.pending }
  }

  /**
   * 只跑一次，之后重复调用拿到同一个 Promise。
   * 关库是不可重入的：第二次 `close()` 真的再跑一遍会撞上
   * 「The database connection is not open」。收到 SIGTERM 之后紧接着
   * 又 Ctrl-C 一下就是这个场景。
   */
  let shutdown: Promise<ShutdownResult> | null = null

  return {
    port: actualPort,
    room,
    close() {
      shutdown ??= runShutdown()
      return shutdown
    },
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

/** 环境变量里的正整数。没给、或者给了个不是正整数的值，就用实现里的默认值 */
function envInt(name: string): number | undefined {
  const raw = process.env[name]
  if (raw === undefined) return undefined
  const n = Number(raw)
  return Number.isInteger(n) && n > 0 ? n : undefined
}

/**
 * PORT 环境变量：1–65535 的整数才合法，其余（没给、空串、NaN、小数、
 * 负数、0、越界）一律回落到默认端口。`Number('abc')` 的 NaN 绝不能
 * 直接进 `listen` —— 那里抛的是看不懂的底层错误，部署时查无对证。
 */
export function resolvePort(raw: string | undefined, fallback = 3000): number {
  if (raw === undefined) return fallback
  const t = raw.trim()
  if (t === '') return fallback
  const n = Number(t)
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    console.warn(`PORT=${JSON.stringify(raw)} 非法，回落到默认端口 ${fallback}`)
    return fallback
  }
  return n
}

if (invokedDirectly) {
  const port = resolvePort(process.env.PORT)
  const dbPath = process.env.DB_PATH ?? 'sg.db'
  startServer(port, dbPath, {
    saveDeadlineMs: envInt('SAVE_DEADLINE_MS'),
    offlinePendingMax: envInt('OFFLINE_PENDING_MAX'),
    trustedProxies: process.env.TRUSTED_PROXIES,
  }).then((h) => {
    console.log(`巴郡东郊已开服：http://localhost:${h.port}`)
    // 启动自检：四个原本没消费者的服务端审计模块在这里被真正调用一次
    const audit = startupAudit()
    if (!audit.ok) console.warn(`启动自检未通过：${audit.failures.join(' / ')}`)
    /**
     * 没有这两个处理器的话，`docker stop` 的 SIGTERM 走 Node 的默认行为
     * ——进程立刻死掉，10 秒宽限期一秒没用上，最近一个落盘周期内所有人的
     * 进度（刚交的悬赏、刚买的装备）连一次写盘机会都没有。
     *
     * `once`：第二个信号不该再开一条流程。close() 本身也是幂等的，
     * 两道一起兜住「SIGTERM 之后手动 Ctrl-C」。
     * 退出码是唯一能让编排系统看见「这次停机没存完」的信号。
     */
    for (const sig of ['SIGTERM', 'SIGINT'] as const) {
      process.once(sig, () => {
        console.log(`收到 ${sig}，开始停机`)
        h.close().then((r) => {
          console.log(r.ok ? '停机完成，存档已全部落盘' : `停机结束，${r.unsaved} 条存档未落盘`)
          process.exit(r.ok ? 0 : 1)
        })
      })
    }
  })
}
