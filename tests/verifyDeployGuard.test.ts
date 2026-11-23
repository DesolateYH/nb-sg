import { describe, it, expect } from 'vitest'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { WebSocketServer } from 'ws'
import { KILL_MS, TEST_MS } from './helpers/spawnScript'

/**
 * verify-deploy.mjs 连的是「未知的远端站点」：第二客户端可能因为房间满 /
 * 版本不符被拒。这种情况下脚本必须打印干净的 FAIL 汇总并退出，而不是在
 * 后面的 `lastB.players.find` 上抛 TypeError —— 那正是它要诊断的场景。
 */
describe('verify-deploy.mjs 的失败收尾', () => {
  it('B 拿不到 welcome / 快照时干净退出，不在 lastB.players 抛栈', async () => {
    const html = '<html><body id="join">巴郡东郊<script src="/index-test.js"></script></body></html>'
    const js = 'x'.repeat(150_000)
    const server = http.createServer((req, res) => {
      if (req.url === '/index-test.js') {
        res.writeHead(200, { 'content-type': 'application/javascript' })
        res.end(js)
      } else {
        res.writeHead(200, { 'content-type': 'text/html' })
        res.end(html)
      }
    })
    const wss = new WebSocketServer({ server })
    let conns = 0
    wss.on('connection', (ws) => {
      const isA = conns++ === 0
      ws.on('message', (d) => {
        const m = JSON.parse(d.toString())
        if (m.t !== 'join') return
        // A 正常入场；B 被拒 —— 不给 welcome，也不推快照
        if (!isA) return
        ws.send(JSON.stringify({ t: 'welcome', playerId: 'A' }))
        ws.send(JSON.stringify({
          t: 'snapshot', ackSeq: 1,
          players: [{ id: 'A', x: 100, y: 100 }], mobs: [],
        }))
      })
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    const port = (server.address() as { port: number }).port
    let lastOut = ''
    try {
      const status = await new Promise<number | null>((resolve, reject) => {
        const child = spawn(process.execPath,
          ['scripts/verify-deploy.mjs', `http://127.0.0.1:${port}/`],
          { cwd: process.cwd() })
        let out = ''
        child.stdout.setEncoding('utf8')
        child.stderr.setEncoding('utf8')
        child.stdout.on('data', (d: string) => { out += d })
        child.stderr.on('data', (d: string) => { out += d })
        const timer = setTimeout(() => { child.kill('SIGKILL'); reject(new Error(`script timed out: ${out}`)) }, KILL_MS)
        child.on('close', (code) => { clearTimeout(timer); lastOut = out; resolve(code) })
      })
      const out = lastOut
      expect(status, out).toBe(1)
      expect(out).toContain('后续检查跳过')
      expect(out).toMatch(/\d+ 项失败，后续检查跳过/)
      expect(out).not.toContain('TypeError')
    } finally {
      for (const c of wss.clients) c.terminate()
      wss.close()
      server.close()
    }
  }, TEST_MS)

  it('超时常量给足，避免多 lane 抢 CPU 时 WS 握手偶发超时', () => {
    expect(KILL_MS).toBeGreaterThanOrEqual(90_000)
    expect(TEST_MS).toBeGreaterThanOrEqual(120_000)
    expect(TEST_MS).toBeGreaterThan(KILL_MS)
  })
})
