// 停机保存的端到端验收。**必须是真的子进程**：同进程里调 close() 证明不了
// 信号处理器装上了没有，而线上 `docker stop` 发过来的就是 SIGTERM——
// 没装处理器的话进程立刻死掉，10 秒宽限期一秒没用上，最近一个落盘周期内
// 所有人的进度连一次写盘机会都没有。
//
// 路线全走公开协议：join 拿凭据 → 走到悬赏木牌 → bountyTake → 收到「接下悬赏」
// → SIGTERM → 等进程退出 → 重开进程 → 同凭据重登 → 断言进度回来了。
import { spawn } from 'node:child_process'
import { unlinkSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import WebSocket from 'ws'
import { BOARD, NPC_RANGE } from '../shared/npc.ts'
import { Store } from '../server/persistence.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DB = '/tmp/nb-sg-smoke-shutdown.db'
/** 写锁被占住的那一轮用单独一个库，免得和上面那些断言互相干扰 */
const BUSY_DB = '/tmp/nb-sg-smoke-shutdown-busy.db'
const PORT = 31000 + Math.floor(Math.random() * 2000)

const cleanDb = (db) => {
  for (const f of [db, db + '-wal', db + '-shm']) if (existsSync(f)) unlinkSync(f)
}
cleanDb(DB)
cleanDb(BUSY_DB)

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * 起一个真正的服务端进程，等它自己报「已开服」才返回。
 *
 * **命令必须和 Dockerfile 的 CMD 逐字一致。** 这里原来写的是
 * `npx tsx server/index.ts`，而那条路让 node 成了 npx 的孙子进程：
 * SIGTERM 发给 npx，它不往下传，停机流程一次都不跑。本地这个脚本当时却是
 * 通过的（信号发给了整组），于是线上容器退出码 1、日志里只有
 * `npm error signal SIGTERM`，而这个脚本还在报「全部通过」——
 * 一个只在生产才会发作的坑，正好被验收脚本的这点差异盖住了。
 * 两边写成同一条命令，这个脚本才真的在验线上那条路。
 */
function startChild({ dbPath = DB, port = PORT, deadlineMs } = {}) {
  const child = spawn('node', ['--import', 'tsx', 'server/index.ts'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      DB_PATH: dbPath,
      ...(deadlineMs === undefined ? {} : { SAVE_DEADLINE_MS: String(deadlineMs) }),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const log = []
  child.stdout.on('data', (d) => log.push(d.toString()))
  child.stderr.on('data', (d) => log.push(d.toString()))
  const exited = new Promise((res) => child.on('exit', (code, signal) => res({ code, signal })))
  const ready = new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error(`子进程 15 秒内没开服：\n${log.join('')}`)), 15000)
    const onData = (d) => {
      if (!d.toString().includes('已开服')) return
      clearTimeout(timer)
      child.stdout.off('data', onData)
      res()
    }
    child.stdout.on('data', onData)
  })
  return { child, ready, exited, log }
}

function connect(join, port = PORT) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  const st = { ws, id: null, token: null, self: null, me: null, notices: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', ...join })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') { st.id = m.playerId; st.token = m.token }
    if (m.t === 'snapshot') {
      st.self = m.self
      st.me = m.players.find((p) => p.id === st.id) ?? st.me
    }
    if (m.t === 'events') {
      for (const e of m.evs) if (e.type === 'notice') st.notices.push(e.text)
    }
  })
  return st
}

/** 等一个条件成立，超时就抛 —— 免得断言在状态还没到位时先跑 */
async function until(label, pred, ms = 8000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (pred()) return
    await sleep(50)
  }
  throw new Error(`等待「${label}」超时`)
}

// ---- 第一次起服：走到木牌前接一张悬赏 ----
let srv = startChild()
await srv.ready

const a = connect({ nickname: '赵子龙', cls: 'jianshi' })
await until('收到 welcome', () => a.token !== null)
const token = a.token
await until('收到首个快照', () => a.me !== null)

// 木牌离出生点 160px，站进 NPC_RANGE 才接得到。只发一条 moveTo：
// 队列空了之后服务端照着 path 继续走，不需要每子步补输入
a.ws.send(JSON.stringify({
  t: 'input',
  inputs: [{ seq: 0, cmd: { type: 'moveTo', x: BOARD.x, y: BOARD.y } }],
}))
await until(
  '走到悬赏木牌前',
  () => Math.hypot(a.me.x - BOARD.x, a.me.y - BOARD.y) <= NPC_RANGE,
)

a.ws.send(JSON.stringify({ t: 'bountyTake', id: 'zhuyeqing' }))
await until('收到「接下悬赏」', () => a.notices.some((t) => t.includes('接下悬赏')))
check('接下悬赏后快照里有进度', a.self.bounty?.id === 'zhuyeqing',
  JSON.stringify(a.self.bounty))
const levelBefore = a.me.level

// 这一刻库里还没有这份进度：周期落盘是每 10 秒一次，上面这一串跑不到那么久。
// 所以接下来读出来的任何东西都只能是 SIGTERM 那条流程写进去的
{
  const probe = new Store(DB)
  check('SIGTERM 之前库里还没有这份悬赏进度',
    probe.load(token)?.bounty == null,
    '（周期落盘还没到点，下面读到的只能是停机流程写的）')
  probe.close()
}

// ---- 真的发 SIGTERM ----
srv.child.kill('SIGTERM')
const first = await srv.exited
check('收到 SIGTERM 后进程自己退出，退出码 0', first.code === 0,
  `code=${first.code} signal=${first.signal}`)
if (first.code !== 0) console.log(srv.log.join(''))

const afterSignal = new Store(DB)
const saved = afterSignal.load(token)
check('停机流程把悬赏进度写进了库', saved?.bounty?.id === 'zhuyeqing',
  JSON.stringify(saved?.bounty))
check('等级也一起写进了库', saved?.level === levelBefore, `Lv.${saved?.level}`)
afterSignal.close()

// ---- 重开进程，同凭据重登 ----
srv = startChild()
await srv.ready
const b = connect({ nickname: '赵子龙', cls: 'jianshi', token })
await until('重登收到快照', () => b.self !== null && b.me !== null)
check('重启后悬赏进度恢复', b.self.bounty?.id === 'zhuyeqing' && b.self.bounty.killed === 0,
  JSON.stringify(b.self.bounty))
check('重启后等级恢复', b.me.level === levelBefore, `Lv.${b.me.level}`)
check('重登拿到的是新的连接期 id，不是凭据', b.id !== token)

// 连着两次 SIGTERM：第二次不该再开一条停机流程，更不该出现二次关库错误
srv.child.kill('SIGTERM')
await sleep(50)
srv.child.kill('SIGTERM')
const second = await srv.exited
check('连发两次 SIGTERM 仍然干净退出', second.code === 0,
  `code=${second.code} signal=${second.signal}`)
const stderr = srv.log.join('')
check('日志里没有二次关库错误', !stderr.includes('database connection is not open'))
check('日志里不出现角色凭据', !stderr.includes(token), '（凭据绝不进日志）')

b.ws.close()
cleanDb(DB)

// ---- 库一直写不进去：停机必须以失败结果退出 ----
//
// 故障是真的：另开一条连接占住写锁，子进程的 upsert 就会等到
// better-sqlite3 的 busy 超时（5 秒）然后抛 SQLITE_BUSY。
// SAVE_DEADLINE_MS 就是方案要求的可配置入口，这里压到一轮，
// 免得在已经注定失败的场景上再等满默认的 7 秒。
const BUSY_PORT = PORT + 1
const busy = startChild({ dbPath: BUSY_DB, port: BUSY_PORT, deadlineMs: 1 })
await busy.ready
const c = connect({ nickname: '张翼德', cls: 'haojie' }, BUSY_PORT)
await until('占锁那一轮收到 welcome', () => c.token !== null)

const blocker = new Database(BUSY_DB)
blocker.exec('BEGIN EXCLUSIVE')
blocker.prepare('CREATE TABLE IF NOT EXISTS lock_probe(a)').run()

busy.child.kill('SIGTERM')
const busyExit = await busy.exited
check('库写不进去时以非零退出码停机', busyExit.code === 1,
  `code=${busyExit.code} signal=${busyExit.signal}（非零是唯一能让编排系统看见「没存完」的信号）`)
check('日志里报了未落盘条数', busy.log.join('').includes('条存档未落盘'),
  busy.log.join('').split('\n').filter((l) => l.includes('存档')).join(' | '))
check('失败的日志里也不出现角色凭据', !busy.log.join('').includes(c.token))

blocker.close()
c.ws.close()
cleanDb(BUSY_DB)

console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
