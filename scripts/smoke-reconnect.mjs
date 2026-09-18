// 重连语义的端到端验收。
// Connection 类本身依赖 window/localStorage，跑不了 Node；这里验证的是
// 它所依赖的服务端契约：断线后带同一个 token 重连能拿回同一个角色，
// 且新连接的 seq 从 0 重新开始也能正常推进。
//
// 第 2 轮追加了后半段：版本握手、消息大小上限、入场期限与失活、建连频率闸。
// 前半段一条没动 —— 那几条仍然是重连语义的主线。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { spawnSync } from 'node:child_process'
import { MAX_CLIENT_MSG_BYTES, ROOM_CAPACITY } from '../shared/constants.ts'
import { MIN_CLIENT_VERSION, PROTOCOL_VERSION } from '../shared/protocol.ts'

const DB = '/tmp/nb-sg-smoke-reconnect.db'
import { existsSync, unlinkSync } from 'node:fs'
for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const h = await startServer(0, DB)

function connect(join) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, token: null, seq: 0, snaps: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', ...join })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') { st.id = m.playerId; st.token = m.token }
    if (m.t === 'snapshot') st.snaps.push(m)
  })
  return st
}
/** 发一条命令（占一个子步），再空跑 ticks 个 tick 让它走完 */
async function move(st, x, y, ticks) {
  st.ws.send(JSON.stringify({
    t: 'input', inputs: [{ seq: st.seq++, cmd: { type: 'moveTo', x, y } }],
  }))
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}
const settle = () => new Promise((r) => setTimeout(r, 400))

// 第一次连接，跑一段路、攒点家当
let c = connect({ nickname: '赵子龙', cls: 'jianshi' })
await settle()
const token = c.token
const { grantExp } = await import('../server/combatResolve.ts')
grantExp(h.room, c.id, 120)
h.room.players.get(c.id).wuzhu = 333
h.room.markDirty(c.id)
const pc = h.room.players.get(c.id)
await move(c, pc.x + 300, pc.y, 20)
const firstId = c.id
const seqBefore = c.seq
// 服务端每 tick 只应用 3 条输入，最后一批发出去到读快照之间天然差一两个 tick
check('第一次连接正常推进', c.snaps.at(-1).ackSeq >= seqBefore - 9,
  `ackSeq=${c.snaps.at(-1).ackSeq} / 已发 ${seqBefore - 1}`)

// 模拟网络掉线
c.ws.terminate()
await settle()
check('掉线后服务端移除玩家', h.room.players.size === 0)

// 重连：带同一个 token，seq 从 0 重来（Connection.onWelcome 里会归零）
const r = connect({ nickname: '赵子龙', cls: 'jianshi', token })
await settle()
check('重连拿到新的会话 playerId', r.id !== firstId)
const rp = h.room.players.get(r.id)
check('重连后角色数据完整恢复', rp.level === 2 && rp.wuzhu === 333,
  `Lv.${rp.level} 五铢 ${rp.wuzhu}`)

const xBefore = rp.x
await move(r, rp.x + 300, rp.y, 20)
await settle()
check('重连后 seq 从 0 重新计数也能正常推进',
  h.room.players.get(r.id).x > xBefore + 100,
  `x ${xBefore.toFixed(0)} → ${h.room.players.get(r.id).x.toFixed(0)}，ackSeq=${r.snaps.at(-1).ackSeq}`)

r.ws.close()

// ---------- 第 2 轮：连接期限、握手与限流 ----------
console.log('---')

/** 连一条、发一条 join、等它回话。返回收到的第一条 welcome 或 error */
function once(port, join, { headers, send = true } = {}) {
  return new Promise((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`, { headers })
    const done = (v) => { resolve({ ...v, ws }) }
    ws.on('open', () => { if (send) ws.send(JSON.stringify({ t: 'join', ...join })) })
    ws.on('message', (d) => {
      const m = JSON.parse(d.toString())
      if (m.t === 'welcome' || m.t === 'error') done(m)
    })
    ws.on('close', () => done({ t: 'closed' }))
    ws.on('error', () => done({ t: 'closed' }))
  })
}

// 旧页面（不带 ver）必须还进得来 —— 这一轮 MIN_CLIENT_VERSION 是 1
const old = await once(h.port, { nickname: '旧页面', cls: 'jianshi' })
check('不带 ver 的旧页面仍然进得来', old.t === 'welcome',
  `MIN_CLIENT_VERSION=${MIN_CLIENT_VERSION} 收到 ${old.t}`)
check('welcome 带着服务端的协议版本', old.ver === PROTOCOL_VERSION, `ver=${old.ver}`)
old.ws.close()

const cur = await once(h.port, { nickname: '新页面', cls: 'jianshi', ver: PROTOCOL_VERSION })
check('带 ver 的新页面同样进得来', cur.t === 'welcome')

// 超过应用层上限的消息：回 BAD_MESSAGE 再断
const big = await new Promise((resolve) => {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname: '大嘴', cls: 'jianshi' })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') {
      ws.send(JSON.stringify({ t: 'chat', text: 'x'.repeat(MAX_CLIENT_MSG_BYTES) }))
    }
    if (m.t === 'error') resolve(m)
  })
})
check('超长消息被拒', big.code === 'BAD_MESSAGE', `code=${big.code}`)
cur.ws.close()
await settle()
check('这些连接退场后房间清空', h.room.players.size === 0, `还剩 ${h.room.players.size}`)
await h.close()

// 期限类的验收单起一台：真实期限是十秒到半分钟级，冒烟脚本等不起
const h2 = await startServer(0, ':memory:', {
  connection: {
    joinDeadlineMs: 200, pingIntervalMs: 40, pongTimeoutMs: 300,
    closeGraceMs: 80, sweepMs: 40,
  },
  // 桶刚好够这台上要建的连接：下面的「无 welcome」与「半开」各占一条，
  // 再加满房的 20 条；第 23 条才该撞上闸。回充设 0 是为了让这条线是确定的
  connectLimit: { burst: ROOM_CAPACITY + 2, perSec: 0 },
})

// 无 welcome：连上来什么都不说
const silent = await once(h2.port, null, { send: false })
check('连上不入场的连接被服务端关掉', silent.t === 'error' && silent.code === 'NOT_JOINED',
  `收到 ${silent.t}/${silent.code ?? ''}`)

// 无 pong / 无首帧：入场之后立刻停止从 TCP 读
const halfOpen = await once(h2.port, { nickname: '半开', cls: 'jianshi' })
check('半开连接入场成功', halfOpen.t === 'welcome')
halfOpen.ws._socket.pause() // 不读 = 解析不到 ping 帧 = 不会回 pong
await new Promise((res) => setTimeout(res, 900))
check('没回 pong 的半开连接被清掉，角色跟着释放', h2.room.players.size === 0,
  `房间里还剩 ${h2.room.players.size}`)

// 建连频率闸：同一个来源地址下的一满房玩家不能被误伤
const many = []
for (let i = 0; i < ROOM_CAPACITY; i++) {
  many.push(await once(h2.port, { nickname: `邻${i}`, cls: 'jianshi' }))
}
check('同一来源地址下的 20 个合法玩家全部入场',
  many.every((m) => m.t === 'welcome'),
  `welcome ${many.filter((m) => m.t === 'welcome').length}/${ROOM_CAPACITY}`)

// 桶用光之后才拒，并且伪造的来源头换不来新配额（默认不信任何代理）
const forged = await once(h2.port, { nickname: '伪造', cls: 'jianshi' },
  { headers: { 'X-Forwarded-For': '198.51.100.9', 'X-Real-IP': '198.51.100.9' } })
check('超出建连配额后回 TOO_MANY_ATTEMPTS，伪造的来源头不作数',
  forged.t === 'error' && forged.code === 'TOO_MANY_ATTEMPTS',
  `收到 ${forged.t}/${forged.code ?? ''}`)

for (const m of many) m.ws.terminate()
await h2.close()

// 停机之后进程要退得出去。**第 1 轮的停机流程不能被这一轮新加的定时器拖住**：
// 心跳扫描那条 setInterval 没清掉的话，close() 之后事件循环还挂着它，
// 进程一直不退 —— 而 docker stop 的宽限期只有 10 秒，超时就是 SIGKILL。
// 这里起一个**不调 process.exit 的**子进程，退不出去就是这条出了问题
const exitCheck = spawnSync('npx', ['tsx', '-e',
  "import('./server/index.ts').then(async (m) => { const h = await m.startServer(0, ':memory:'); await h.close() })",
], { timeout: 30_000, encoding: 'utf8' })
check('close() 之后进程自然退出（新加的定时器都清掉了）',
  exitCheck.status === 0 && !exitCheck.error,
  `status=${exitCheck.status} ${exitCheck.error?.code ?? ''}`)

for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)
console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
