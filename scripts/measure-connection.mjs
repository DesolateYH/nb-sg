// 第 2 轮「连接与重连体验」的几个数从哪来。
// 方案第 4 节写明「本方案不填写未经验证的毫秒数或字节数」，所以
// shared/constants.ts 里那几个连接相关的常量必须先由这个脚本量出来。
//
//   npx tsx scripts/measure-connection.mjs             # 全部四段
//   npx tsx scripts/measure-connection.mjs --bots 8    # 换人数量快照速率
//
// 四段：
//   1. 合法最大消息    —— 按 parseClientMsg 自己的上界构造，逐条验证「能解析」
//   2. 每客户端快照速率 —— 真服务器 + 真 WS + 真机器人，量线路上的字节
//   3. 停止读取的客户端 —— bufferedAmount 怎么涨，以及它涨的时候别人还收不收得到
//   4. ping/pong 往返   —— 本机这一跳的量级
import WebSocket, { WebSocketServer } from 'ws'
import { parseClientMsg } from '../shared/protocol.ts'
import { CLASS_IDS } from '../shared/classes.ts'
import {
  CENTER_X, CENTER_Y, CHAT_MAX_LEN, INPUT_SEND_MS, INVENTORY_SLOTS,
  MAX_SKILL_SLOTS, NICKNAME_MAX, SUBSTEPS_PER_TICK,
} from '../shared/constants.ts'
import {
  safeDiv, rateText, NOMINAL_SNAP_HZ, rateDeviationPct, rateVerdict,
} from '../shared/connectionRate.ts'
import { snapRow, renderSnapRow, connectionSectionTitle } from '../shared/connectionReport.ts'
import { argEcho, argValue } from './lib/cliArg.mjs'

// 服务端那一侧的 WebSocket 对象：只有它身上才有 bufferedAmount 与 bytesWritten，
// 而 startServer 不导出 wss。按**对端端口**配对，比按 accept 顺序配对可靠。
// 必须在 startServer 之前挂上。
const byRemotePort = new Map()
const origEmit = WebSocketServer.prototype.emit
WebSocketServer.prototype.emit = function patched(ev, ...args) {
  if (ev === 'connection' && args[0]?._socket) {
    byRemotePort.set(args[0]._socket.remotePort, args[0])
  }
  return origEmit.call(this, ev, ...args)
}

const argv = process.argv.slice(2)
// 本脚本原来"给了 flag 但没给值"回退 d（不是 true）；保留这一语义，只新增 = 写法。
const arg = (n, d) => {
  const v = argValue(argv, n, d)
  return v === true ? d : v
}
const BOTS = Number(arg('bots', 20))
const SEC = Number(arg('sec', 10))
const STALL = Number(arg('stall', 60))
// 参数写错要在启动服务端之前就说人话退出：否则要跑满一分钟才在 samples.at(-1)
// 抛 TypeError，更早的几段还会先用 NaN 参数把指标污染成 NaN/-Infinity。
for (const [name, value] of [['bots', BOTS], ['sec', SEC], ['stall', STALL]]) {
  if (!Number.isInteger(value) || value <= 0) {
    console.error(`参数错误：--${name} 必须是正整数`)
    process.exit(1)
  }
}
// 启动就把有效参数按统一写法回显：静默吞掉的 --flag=value 从这里一眼看得出来。
console.log(`参数 ${argEcho(argv, ['bots', 'sec', 'stall'])}`)
const { startServer } = await import('../server/index.ts')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const bytes = (s) => Buffer.byteLength(s, 'utf8')

// ---------- 1. 合法最大消息 ----------
// 每一条都要**真的被 parseClientMsg 接受**，否则「合法」二字不成立。
console.log('=== 1. 合法最大消息（逐条经 parseClientMsg 验证）===')

const MAX_INPUTS_PER_MSG = 60 // protocol.ts 里的私有常量，构造时照抄一份
const ID_MAX = 64             // token / dropId / targetId / 队伍与切磋的 id 上界
const SEQ_MAX = Number.MAX_SAFE_INTEGER // 协议只要求「非负整数」
const COORD = -1234.5678901234567       // 位数最多的有限小数坐标

const cands = [
  ['input（60 条子步，每条 cast 带 targetId，seq 取协议上界）', JSON.stringify({
    t: 'input',
    inputs: Array.from({ length: MAX_INPUTS_PER_MSG }, () => ({
      seq: SEQ_MAX,
      cmd: {
        type: 'cast', slot: MAX_SKILL_SLOTS - 1, x: COORD, y: COORD,
        targetId: 'x'.repeat(ID_MAX),
      },
    })),
  })],
  ['input（真实形状：只有第一条带 cast，seq 是连打一天的量级）', JSON.stringify({
    t: 'input',
    inputs: Array.from({ length: MAX_INPUTS_PER_MSG }, (_, i) => ({
      seq: 24 * 3600 * 60 + i,
      cmd: i === 0
        ? { type: 'cast', slot: 6, x: COORD, y: COORD, targetId: 'x'.repeat(36) }
        : null,
    })),
  })],
  ['join（12 汉字昵称 + 64 字符 token + ver）', JSON.stringify({
    t: 'join', nickname: '龙'.repeat(NICKNAME_MAX), cls: 'jianshi',
    token: 'x'.repeat(ID_MAX), ver: 2,
  })],
  [`chat（${CHAT_MAX_LEN} 个汉字）`, JSON.stringify({ t: 'chat', text: '汉'.repeat(CHAT_MAX_LEN) })],
  [`chat（${CHAT_MAX_LEN} 个控制字符，JSON 转义后同长度最占字节）`,
    JSON.stringify({ t: 'chat', text: ''.repeat(CHAT_MAX_LEN) })],
  ['pickup（64 字符 dropId）', JSON.stringify({ t: 'pickup', dropId: 'x'.repeat(ID_MAX) })],
  ['shopSell（最大 slot 与数量）', JSON.stringify({
    t: 'shopSell', slot: INVENTORY_SLOTS - 1, count: 99,
  })],
  ['partyInvite（64 字符 id）', JSON.stringify({ t: 'partyInvite', id: 'x'.repeat(ID_MAX) })],
]

let legalMax = 0
for (const [name, raw] of cands) {
  const ok = parseClientMsg(raw) !== null
  const n = bytes(raw)
  if (ok) legalMax = Math.max(legalMax, n)
  console.log(`  ${ok ? '可解析' : '被拒绝'}  ${String(n).padStart(6)} 字节  ${name}`)
}
console.log(`  → 合法最大消息 = ${legalMax} 字节`)

// ---------- 真服务器 ----------
const h = await startServer(0, ':memory:')
const url = `ws://127.0.0.1:${h.port}`

function bot(nickname, cls) {
  const st = {
    nickname, ws: null, id: null, seq: 0, snaps: 0, lastSnapAt: 0,
    x: CENTER_X, y: CENTER_Y, mobs: [], paused: false,
  }
  const ws = new WebSocket(url)
  st.ws = ws
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (data) => {
    const m = JSON.parse(data.toString())
    if (m.t === 'welcome') { st.id = m.playerId; return }
    if (m.t !== 'snapshot') return
    st.snaps += 1
    const me = m.players.find((p) => p.id === st.id)
    if (me) { st.x = me.x; st.y = me.y }
    st.mobs = m.mobs
  })
  ws.on('error', () => {})
  return st
}

/** 这个机器人在服务端那一侧的 WebSocket 对象 */
const serverSide = (b) => byRemotePort.get(b.ws._socket.localPort)

const bots = []
for (let i = 0; i < BOTS; i++) bots.push(bot(`机${i}`, CLASS_IDS[i % CLASS_IDS.length]))
await sleep(1500)
const joined = bots.filter((b) => b.id !== null).length
console.log('')
console.log(connectionSectionTitle(joined, SEC))
if (joined === 0) throw new Error('一个机器人都没进房')

// 行为循环：和 perf.mjs 一样锁最近的活怪，让快照里真的有事发生
let frame = 0
const timer = setInterval(() => {
  frame += 1
  const lock = frame % Math.round(1200 / INPUT_SEND_MS) === 0
  for (const b of bots) {
    if (b.ws.readyState !== WebSocket.OPEN || !b.id || b.paused) continue
    const inputs = []
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      let cmd = null
      if (i === 0 && lock) {
        let best = null; let bestD = Infinity
        for (const m of b.mobs) {
          if (m.dead) continue
          const d = Math.hypot(m.x - b.x, m.y - b.y)
          if (d < bestD) { bestD = d; best = m }
        }
        cmd = best
          ? { type: 'attackTarget', id: best.id }
          : {
            type: 'moveTo',
            x: CENTER_X + (Math.random() - 0.5) * 600,
            y: CENTER_Y + (Math.random() - 0.5) * 600,
          }
      }
      inputs.push({ seq: b.seq++, cmd })
    }
    b.ws.send(JSON.stringify({ t: 'input', inputs }))
  }
}, INPUT_SEND_MS)

// 线路上的字节只有 TCP 层知道（ws 交给回调的 payload 已经解压过了），
// 而线上排队的正是压缩之后那个量
const wire = (b) => serverSide(b)?._socket?.bytesWritten ?? 0
await sleep(1000)
const w0 = bots.map(wire)
const s0 = bots.map((b) => b.snaps)
const t0 = performance.now()
// 健康连接的 bufferedAmount 分布。**必须密采**：zlib 走线程池，一条快照
// 从 send 到压完之间就挂在 _sender._bufferedBytes 上，500ms 采一次会正好错过
const healthy = []
const sampler = setInterval(() => {
  for (const b of bots) {
    const s = serverSide(b)
    if (s) healthy.push(s.bufferedAmount)
  }
}, 20)
await sleep(SEC * 1000)
clearInterval(sampler)
const ms = performance.now() - t0
// 每客户端速率走 safeDiv：bots=1 / 窗口退化时回退 0，正常量级逐位不变。
const perBot = bots.map((b, i) => ({
  kb: safeDiv(wire(b) - w0[i], ms / 1000) / 1024,
  snaps: safeDiv(b.snaps - s0[i], ms / 1000),
}))
const live = perBot.filter((p) => p.snaps > 0)
const avgKb = safeDiv(live.reduce((s, p) => s + p.kb, 0), live.length)
const maxKb = live.length ? live.reduce((m, p) => (p.kb > m ? p.kb : m), -Infinity) : 0
const avgSnap = safeDiv(live.reduce((s, p) => s + p.snaps, 0), live.length)
healthy.sort((a, b) => a - b)
// 零样本时没有分位数可报，回 undefined 让 rateText 打占位符。
const pc = (p) => (healthy.length ? healthy[Math.max(0, Math.min(healthy.length - 1, Math.floor(p * (healthy.length - 1))))] : undefined)
console.log(`  每客户端线路出站：平均 ${rateText(avgKb)} KB/s，最大 ${rateText(maxKb)} KB/s`)
console.log('  ' + renderSnapRow(snapRow('每客户端快照条数', avgSnap)))
console.log(`  一条快照的线路字节：平均 ${rateText(safeDiv(avgKb * 1024, avgSnap), 0)} 字节`)
console.log(`  健康连接的 bufferedAmount（${healthy.length} 个样本，20ms 一采）：` +
  `p50 ${rateText(pc(0.5), 0, '—')}  p95 ${rateText(pc(0.95), 0, '—')}  p999 ${rateText(pc(0.999), 0, '—')}  最大 ${rateText(healthy.at(-1), 0, '—')} 字节`)

// ---------- 3. 停止读取的客户端 ----------
console.log('')
console.log('=== 3. 一个客户端停止读取之后 ===')
const victim = bots.find((b) => b.id !== null)
const others = bots.filter((b) => b !== victim && b.id !== null)
victim.paused = true
victim.ws._socket.pause() // 不再从 TCP 读：内核窗口填满之后服务端那侧开始排队
// 按 bot 对象记基线：过滤后的下标与 bots 原下标不同，别用 i 错位配对。
const before = new Map(others.map((b) => [b, b.snaps]))
const vStart = performance.now()
const samples = []
for (let i = 0; i < STALL; i++) {
  await sleep(1000)
  samples.push([
    (performance.now() - vStart) / 1000,
    serverSide(victim)?.bufferedAmount ?? -1,
  ])
}
const win = (performance.now() - vStart) / 1000
console.log('  卡住的那条连接，服务端 bufferedAmount 随时间：')
for (const [t, v] of samples) {
  console.log(`    ${t.toFixed(1).padStart(5)}s  ${String(v).padStart(9)} 字节`)
}
const grow = safeDiv(samples.at(-1)?.[1] ?? NaN, win)
console.log(`  → 排队增速 ≈ ${rateText(grow / 1024)} KB/s`)
// bots=1 时 others 为 0 人：旧代码 0/0 在这里印 NaN，现在 safeDiv 回退 0。
// 保持旧式 (总量/人数)/窗口 的逐位顺序，合并成单次除法会差一 ULP。
const othersRate = safeDiv(
  safeDiv(others.reduce((s, b) => s + (b.snaps - (before.get(b) ?? b.snaps)), 0), others.length),
  win,
)
console.log('  ' + renderSnapRow(snapRow(`同期其余 ${others.length} 人收到的快照`, othersRate)))

// ---------- 4. ping/pong 往返 ----------
console.log('')
console.log('=== 4. ping/pong 往返（本机回环这一跳）===')
{
  const c = new WebSocket(url)
  await new Promise((r) => c.once('open', r))
  const rtts = []
  for (let i = 0; i < 20; i++) {
    const t = performance.now()
    await new Promise((r) => { c.once('pong', r); c.ping() })
    rtts.push(performance.now() - t)
    await sleep(50)
  }
  rtts.sort((a, b) => a - b)
  console.log(`  20 次：中位 ${rateText(rtts[10], 2, '—')}ms，最大 ${rateText(rtts.at(-1), 2, '—')}ms`)
  console.log('  （只说明本机这一跳。跨公网那一跳没有量，取值依据见报告）')
  c.terminate()
}

clearInterval(timer)
for (const b of bots) b.ws.terminate()
await h.close()
process.exit(0)
