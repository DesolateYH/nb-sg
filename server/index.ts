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
  const wss = new WebSocketServer({ server: httpServer })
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
