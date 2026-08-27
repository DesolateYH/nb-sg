import http from 'node:http'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import express from 'express'
import { WebSocketServer } from 'ws'
import { TICK_DT } from '../shared/constants'
import { runTick } from './loop'
import { attachConnection } from './net'
import { Store } from './persistence'
import { Room } from './room'
import { spawnAllMobs } from './spawner'

export interface ServerHandle {
  port: number
  room: Room
  close(): Promise<void>
}

export async function startServer(port = 3000, dbPath = 'sg.db'): Promise<ServerHandle> {
  const app = express()
  const here = path.dirname(fileURLToPath(import.meta.url))
  // Vite 产物；未 build 时该目录不存在，express.static 会直接 404，不影响 WS
  app.use(express.static(path.resolve(here, '../dist/client')))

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
  })
  const room = new Room()
  room.store = new Store(dbPath)
  spawnAllMobs(room)

  wss.on('connection', (ws) => attachConnection(room, ws))

  const timer = setInterval(() => runTick(room), TICK_DT * 1000)

  await new Promise<void>((res) => httpServer.listen(port, res))
  const addr = httpServer.address()
  const actualPort = typeof addr === 'object' && addr !== null ? addr.port : port

  return {
    port: actualPort,
    room,
    async close() {
      clearInterval(timer)

      // 顺序要紧：socket 的 close 事件是异步派发的，会触发 removePlayer → flushPlayer。
      // 若先关库再拆连接，那些迟到的回调会撞上一个已关闭的数据库连接，
      // 那一刻的存档就丢了。所以先把在线玩家全部落盘，再把 store 摘掉
      // （之后到达的 flushPlayer 变成 no-op），最后才真正关库。
      for (const id of [...room.players.keys()]) room.flushPlayer(id)
      const store = room.store
      room.store = null

      for (const client of wss.clients) client.terminate()
      wss.close()
      // **必须先掐断空闲的 keep-alive 连接。** `httpServer.close()` 只是停止
      // 接受新连接，已建立的连接要等对端关或者超时——而 scripts/smoke.mjs 里
      // 那两次 fetch 留下的 keep-alive socket 一直空闲着，于是 close() 的回调
      // 永远不来，脚本挂到被 timeout 杀掉（退出码 124）。生产上收到 SIGTERM
      // 时同理：不掐断就得干等一个 keep-alive 周期才退得出去。
      httpServer.closeAllConnections()
      await new Promise<void>((res) => httpServer.close(() => res()))
      store?.close()
    },
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  const port = Number(process.env.PORT ?? 3000)
  const dbPath = process.env.DB_PATH ?? 'sg.db'
  startServer(port, dbPath).then((h) => {
    console.log(`巴郡东郊已开服：http://localhost:${h.port}`)
  })
}
