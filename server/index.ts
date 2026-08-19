import http from 'node:http'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import express from 'express'
import { WebSocketServer } from 'ws'
import { TICK_DT } from '../shared/constants'
import { runTick } from './loop'
import { attachConnection } from './net'
import { Room } from './room'
import { spawnAllMobs } from './spawner'

export interface ServerHandle {
  port: number
  room: Room
  close(): Promise<void>
}

export async function startServer(port = 3000): Promise<ServerHandle> {
  const app = express()
  const here = path.dirname(fileURLToPath(import.meta.url))
  // Vite 产物；未 build 时该目录不存在，express.static 会直接 404，不影响 WS
  app.use(express.static(path.resolve(here, '../dist/client')))

  const httpServer = http.createServer(app)
  const wss = new WebSocketServer({ server: httpServer })
  const room = new Room()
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
      for (const client of wss.clients) client.terminate()
      wss.close()
      await new Promise<void>((res) => httpServer.close(() => res()))
    },
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  const port = Number(process.env.PORT ?? 3000)
  startServer(port).then((h) => {
    console.log(`巴郡东郊已开服：http://localhost:${h.port}`)
  })
}
