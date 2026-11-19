// 量「两条服务器消息之间隔多久」。**第 2 轮失活期限的唯一数值依据。**
//
// 客户端判失活的办法是「多久没收到服务器的任何消息」（方案第 4 节第 2 轮
// 第三条：客户端不自己发心跳）。要定这个期限，就得先知道正常情况下这个间隔
// 最大能到多少 —— 服务端标称 20Hz（TICK_RATE，一 tick 一条快照），但中间还隔着
// permessage-deflate 压缩、事件批（一 tick 一条 events）、setInterval 的漂移，
// 以及满房时一轮 tick 的实际耗时。拍一个数就会两头错：短了正常玩着被判断线，
// 长了半开连接要挂很久才发现。
//
// 用法：npx tsx scripts/measure-msg-gap.mjs [--seconds=20] [--players=1,10,20]
//
// 边界：跑在本机回环上，**量不到真实网络的抖动与排队**（线上那台 VPS 上行
// 只有 ~78 KB/s）。所以它给的是「服务端自己能做到多齐」的下界，期限要在它
// 之上留出链路的余量。
import { WebSocket } from 'ws'
import { startServer } from '../server/index.ts'
import { INPUT_SEND_MS, SIM_DT, TICK_RATE } from '../shared/constants.ts'
import { PROTOCOL_VERSION } from '../shared/protocol.ts'

const argv = process.argv.slice(2)
const arg = (k, d) => {
  const hit = argv.find((a) => a.startsWith(`--${k}=`))
  return hit ? hit.slice(k.length + 3) : d
}
const SECONDS = Number(arg('seconds', '20'))
const GROUPS = String(arg('players', '1,10,20')).split(',').map(Number)
// --seconds 写错会变成 NaN：sleep(NaN) 立即返回，一个间隔都采不到，
// 最后报一句「NaNs 内没收到可观测消息」——参数名都没提。先说人话退出。
if (!Number.isFinite(SECONDS) || SECONDS <= 0) {
  console.error('参数错误：--seconds 必须是正数秒，例如 --seconds=20')
  process.exit(1)
}
// 空串、0、NaN 都会让下面的 for 循环一个 bot 都不建，然后在 bots[0].st 抛栈。
// 这是定失活期限的脚本，参数写错要先说人话，而不是甩一个 TypeError
if (GROUPS.length === 0 || GROUPS.some((n) => !Number.isInteger(n) || n <= 0)) {
  console.error('参数错误：--players 至少给一个正整数，例如 --players=1,10,20')
  process.exit(1)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))]

/** 一个假客户端：join 之后按真实客户端的节奏灌输入（60Hz 采样、50ms 一包） */
function bot(url, nickname, observe) {
  const ws = new WebSocket(url)
  const st = { gaps: [], last: 0, msgs: 0, kinds: new Map(), joined: false }
  let seq = 0
  let timer = null
  ws.on('open', () => {
    ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi', ver: PROTOCOL_VERSION }))
  })
  ws.on('message', (raw) => {
    const now = performance.now()
    const m = JSON.parse(String(raw))
    if (m.t === 'welcome') {
      st.joined = true
      st.last = now
      // 真实客户端每 INPUT_SEND_MS 发一包，一包里是这段时间里跑过的子步
      timer = setInterval(() => {
        const inputs = []
        const n = Math.round(INPUT_SEND_MS / 1000 / SIM_DT)
        for (let i = 0; i < n; i++) {
          // 隔一会儿点一次地：命令流与纯移动流的快照大小不同
          const cmd = i === 0 && Math.random() < 0.2
            ? { type: 'moveTo', x: 2400 + (Math.random() - 0.5) * 600, y: 2400 + (Math.random() - 0.5) * 600 }
            : null
          inputs.push({ seq: seq++, cmd })
        }
        if (ws.readyState === ws.OPEN) ws.send(JSON.stringify({ t: 'input', inputs }))
      }, INPUT_SEND_MS)
      return
    }
    if (!observe || !st.joined) return
    st.msgs++
    st.kinds.set(m.t, (st.kinds.get(m.t) ?? 0) + 1)
    if (st.last > 0) st.gaps.push(now - st.last)
    st.last = now
  })
  ws.on('error', () => { /* 关的时候会来一条，忽略 */ })
  return { ws, st, stop: () => { if (timer) clearInterval(timer); ws.close() } }
}

console.log(`标称：TICK_RATE=${TICK_RATE}Hz → 一条快照 ${(1000 / TICK_RATE).toFixed(1)}ms`)
const rows = []
for (const n of GROUPS) {
  const h = await startServer(0, ':memory:')
  const url = `ws://127.0.0.1:${h.port}`
  const bots = []
  for (let i = 0; i < n; i++) bots.push(bot(url, `甲${i}`, i === 0))
  await sleep(SECONDS * 1000)
  const st = bots[0].st
  const sorted = [...st.gaps].sort((a, b) => a - b)
  const top = [...st.gaps].sort((a, b) => b - a).slice(0, 5)
  for (const b of bots) b.stop()
  await sleep(200)
  await h.close()
  // 观测量为空时 pct(...) 是 undefined，.toFixed 会抛 TypeError —— 同样先说人话
  if (sorted.length === 0) {
    console.error(`${n} 人在 ${SECONDS}s 内没收到可观测消息，无法计算间隔`)
    process.exit(1)
  }
  const row = {
    players: n,
    收到消息: st.msgs,
    类型: [...st.kinds].map(([k, v]) => `${k}×${v}`).join(' '),
    p50: +pct(sorted, 0.5).toFixed(1),
    p99: +pct(sorted, 0.99).toFixed(1),
    最大: +top[0].toFixed(1),
    前五大: top.map((v) => +v.toFixed(1)).join(', '),
  }
  rows.push(row)
  console.log(`\n--- ${n} 人在线（观测其中一人，${SECONDS}s）---`)
  for (const [k, v] of Object.entries(row)) console.log(`  ${k}: ${v}`)
}

const worst = Math.max(...rows.map((r) => r.最大))
console.log(`\n全部分组里最大的一次间隔：${worst.toFixed(1)}ms`
  + `（= 标称 ${(worst / (1000 / TICK_RATE)).toFixed(1)} 个 tick）`)
process.exit(0)
