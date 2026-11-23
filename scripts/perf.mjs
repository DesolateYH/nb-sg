// 压测：8 个人同时在打，量服务端跟不跟得上、浏览器掉不掉帧。
// 不属于产品代码 —— 产品代码里一个埋点都没加，四个指标全部外部可观测。
//
//   npx tsx scripts/perf.mjs                      # 7 机器人 + 1 个无头浏览器，20 秒
//   npx tsx scripts/perf.mjs --bots 15 --sec 30   # 压到 16 人
//   npx tsx scripts/perf.mjs --no-browser         # 只量服务端，快得多
//   npx tsx scripts/perf.mjs --build off          # 跳过构建（改了 client/ 就别跳）
//
// 退出码：任一指标越界为 1，所以它同时是一道回归门。
//
// 一个诚实的边界：机器人与服务器**同进程**，Node 单线程，所以它们会和服务端
// 循环抢 CPU，进程 CPU 那一栏含机器人自己的开销。这栏只用来看趋势
// （前后同样的机器人数），真正的服务端判据是 tick 频率 —— setInterval 不补偿，
// runTick 一超过 50ms，快照里的 tick 号推进就会掉到 20Hz 以下，藏不住。
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import { startServer } from '../server/index.ts'
import { findChromium } from './lib/chromium.mjs'
import { CLASS_IDS } from '../shared/classes.ts'
import { CENTER_X, CENTER_Y, INPUT_SEND_MS, SUBSTEPS_PER_TICK, TICK_RATE } from '../shared/constants.ts'

// ---------- 参数 ----------
const argv = process.argv.slice(2)
function arg(name, fallback = null) {
  const i = argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = argv[i + 1]
  return v && !v.startsWith('--') ? v : true
}
// 布尔开关靠 arg() 返回 true 工作，但数值开关拿到 true 会被 Number(true) 悄悄变成 1。
// 数值字段统一走这里：无值就当 NaN，交给下方校验说人话退出。
function numArg(name, fallback) {
  const v = arg(name, null)
  if (v === null) return Number(fallback)
  return v === true ? NaN : Number(v)
}

const OPT = {
  bots: numArg('bots', 7),
  seconds: numArg('sec', 20),
  browser: !arg('no-browser', false),
  build: arg('build', 'on') !== 'off',
  // 阈值。默认值是在这台机器的基线上定的，压到更多人时用命令行放宽。
  //
  // tick 19.4 而不是 19.5：`setInterval(50)` 本身就不精确，空载也只有 19.5 上下，
  // 卡到 19.4 以下才说明 runTick 真的超预算了。
  tickHzMin: numArg('tick-min', 19.4),
  frameP95Max: numArg('frame-p95-max', 40),
  blockMax: numArg('block-max', 200),
  // 每客户端线路入站上限。线上那台的公网上行实测 ~78 KB/s，8 个人分摊
  // 就是不到 10 KB/s 一个人 —— 这一栏是**唯一直接对着线上瓶颈的闸**
  kbMax: numArg('kb-max', 10),
  // 快照到达间隔的 p95。标称 50ms，150 已经是「三帧才来一次」——
  // 再高客户端手里的位置就旧得连 RANGE_SLACK 都盖不住了
  gapP95Max: numArg('gap-p95-max', 150),
  // 采一份 CPU profile，打印自身耗时前 20 的函数。诊断用 ——
  // 「主线程被占住 1000ms/s」只说明堵了，不说明堵在哪，而没有这一栏就只能靠猜
  profile: !!arg('profile', false),
  // 用真 GPU（本机 Metal）而不是 SwiftShader 软件光栅化。
  // SwiftShader 下 profile 里 96% 是 gl.bufferData / bufferSubData —— 软件驱动
  // 把顶点上传做成了同步 memcpy，量到的是驱动成本而不是我们改的那些成本。
  // 真 GPU 下这一块几乎免费，剩下的才是 JS。默认开。
  swiftshader: !!arg('swiftshader', false),
  // 连**已经部署好的**服务器压，而不是本机起一个。形如
  //   --remote http://example.com/sg/
  // 本机的读数说明不了线上：那台是小 VPS，而每客户端近 100KB/s 的入站量
  // 乘上人数之后，上行带宽本身就可能是瓶颈 —— 带宽排队会同时造成
  // 「卡」和「瞬移」（快照挤成一批到达）。这个开关就是用来验它的。
  remote: arg('remote', null),
}
// 数值参数写错会变成 NaN：sleep(NaN) 立即返回、for 循环一圈不跑、
// NaN 与阈值比恒为 false —— 一整套指标和回归门全是假的。先说人话退出。
const numericArgs = [
  ['bots', OPT.bots, (v) => Number.isInteger(v) && v > 0],
  ['sec', OPT.seconds, (v) => Number.isFinite(v) && v > 0],
  ['tick-min', OPT.tickHzMin, (v) => Number.isFinite(v) && v >= 0],
  ['frame-p95-max', OPT.frameP95Max, (v) => Number.isFinite(v) && v >= 0],
  ['block-max', OPT.blockMax, (v) => Number.isFinite(v) && v >= 0],
  ['kb-max', OPT.kbMax, (v) => Number.isFinite(v) && v >= 0],
  ['gap-p95-max', OPT.gapP95Max, (v) => Number.isFinite(v) && v >= 0],
]
for (const [name, value, ok] of numericArgs) {
  if (!ok(value)) {
    console.error(`参数错误：--${name} 必须是有效数字`)
    process.exit(1)
  }
}

// ---------- 小工具 ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * 这条连接到目前为止从 TCP 上读了多少字节。
 * `ws` 把 payload 解压之后才交给回调，所以线路上的真实量只能问 socket。
 */
function wireBytes(b) {
  return b.ws?._socket?.bytesRead ?? 0
}

/** 分位数。n 小的时候用最近邻，插值在几百个样本上没有意义 */
function pct(sorted, p) {
  if (sorted.length === 0) return NaN
  return sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))]
}


// ---------- 构建 ----------
// 服务器托管的是 dist/。改了 client/ 不 build，浏览器那一栏量的就是上一版画面。
// 这个坑 shot.mjs 踩过两次，同样堵在工具里。
// 连远端时不构建 —— 那边跑的是它自己那一版，本机构建什么都不影响。
if (OPT.build && !OPT.remote) {
  const t0 = Date.now()
  // --profile 时保留函数名（esbuild keepNames），否则 profile 打出来全是
  // 单字母。PERF_KEEP_NAMES 由 vite.config.ts 读
  const r = spawnSync('npm', ['run', 'build'], {
    encoding: 'utf8',
    env: OPT.profile ? { ...process.env, PERF_KEEP_NAMES: '1' } : process.env,
  })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
  console.log(`已重新构建（${Date.now() - t0}ms）`)
}

// ---------- 服务器 ----------
const h = OPT.remote ? null : await startServer(0, ':memory:')
const httpBase = OPT.remote
  ? String(OPT.remote).replace(/\/?$/, '/')
  : `http://127.0.0.1:${h.port}/`
const wsUrl = httpBase.replace(/^http/, 'ws')
console.log(`服务器 ${OPT.remote ? httpBase + '（远端）' : ':' + h.port}  ` +
  `机器人 ${OPT.bots}  浏览器 ${OPT.browser ? '开' : '关'}  窗口 ${OPT.seconds}s`)

// ---------- 机器人 ----------
/**
 * 一个机器人 = 一条真 WS 连接 + 真实的输入节奏（60Hz 子步、每 50ms 打包发）。
 *
 * 用真连接而不是往 room 里塞 PlayerState：只有走完整的 join，服务端才会为它
 * 建 ClientCtx、跑输入队列、算 A*、往它推快照 —— 那些正是我们要压的东西。
 */
function makeBot(nickname, cls) {
  const st = {
    nickname, ws: null, id: null, seq: 0,
    msgs: 0, raw: 0, wire0: 0, wire: 0,
    // tick 抽样：首末各记一次，配墙钟算实际频率
    firstTick: null, firstAt: 0, lastTick: null, lastAt: 0,
    // 快照**到达间隔**。这一栏是瞬移的直接判据：服务端每 50ms 发一帧，
    // 到达间隔一旦忽长忽短（或者两帧挤在同一毫秒），插值就没法把运动摊平。
    // 见 spec §3.1 —— 那一节修的正是「把到达时刻当时间轴」。
    gaps: [], lastSnapAt: 0,
    x: CENTER_X, y: CENTER_Y, mobs: [], targetId: null,
    // 房间里有几个人。远端模式下读不到 room，只能从快照里看
    peers: 0,
    counting: false,
  }
  const ws = new WebSocket(wsUrl)
  st.ws = ws
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (data) => {
    if (st.counting) {
      st.msgs += 1
      // 这是**解压后**的量。真正在线上排队的是压缩后的字节，那个数只有
      // TCP 层知道 —— 见下面的 wireBytes()。两个都记，比值就是压缩率
      st.raw += data.length ?? Buffer.byteLength(String(data))
    }
    const m = JSON.parse(data.toString())
    if (m.t === 'welcome') { st.id = m.playerId; return }
    if (m.t !== 'snapshot') return
    const me = m.players.find((p) => p.id === st.id)
    if (me) { st.x = me.x; st.y = me.y }
    st.mobs = m.mobs
    st.peers = m.players.length
    const now = performance.now()
    if (st.counting) {
      if (st.firstTick === null) { st.firstTick = m.tick; st.firstAt = now }
      st.lastTick = m.tick
      st.lastAt = now
      if (st.lastSnapAt) st.gaps.push(now - st.lastSnapAt)
    }
    st.lastSnapAt = now
  })
  ws.on('error', () => { /* 收摊时的 ECONNRESET 无所谓 */ })
  return st
}

const bots = []
for (let i = 0; i < OPT.bots; i++) {
  bots.push(makeBot(`机${i}`, CLASS_IDS[i % CLASS_IDS.length]))
}
await sleep(1500)
const joined = bots.filter((b) => b.id !== null).length
console.log(`机器人已进房：${joined}/${OPT.bots}`)
if (joined === 0) throw new Error('一个机器人都没进房间，服务器地址对吗')

/**
 * 行为循环。一条定时器管全部机器人，节奏和真客户端一致：
 * 每 INPUT_SEND_MS 攒 SUBSTEPS_PER_TICK 条子步再发一包。
 *
 * 主行为是**锁最近的活怪**：`attackTarget` 一发，服务端的 stepPlayer 就会自己
 * 寻路追过去（`shared/sim.ts:211`），进射程就按 CD 出手。所以一条命令同时
 * 压到 A*、射程判定、伤害结算与事件广播四件事 —— 而这正是要复现的那个场面。
 *
 * 第一版这里每 3 秒撒一个随机落点，结果机器人一直在赶路、很少真的打起来，
 * 每客户端每秒只有 9 条事件；真实混战高一个量级。随机落点只在**没有怪**时才发，
 * 用来把人从空地上挪回怪堆里。
 */
let botFrame = 0
const botTimer = setInterval(() => {
  botFrame += 1
  const wantLock = botFrame % Math.round(1200 / INPUT_SEND_MS) === 0
  for (const b of bots) {
    if (b.ws.readyState !== WebSocket.OPEN || !b.id) continue
    const inputs = []
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      let cmd = null
      if (i === 0 && wantLock) {
        let best = null
        let bestD = Infinity
        for (const m of b.mobs) {
          if (m.dead) continue
          const d = Math.hypot(m.x - b.x, m.y - b.y)
          if (d >= bestD) continue
          bestD = d
          best = m
        }
        if (best) {
          cmd = { type: 'attackTarget', id: best.id }
          b.targetId = best.id
        } else {
          // 一只活怪都没有（全被打死、都在等重生）：换个落点，别站着
          const a = Math.random() * Math.PI * 2
          const r = 150 + Math.random() * 300
          cmd = { type: 'moveTo', x: CENTER_X + Math.cos(a) * r, y: CENTER_Y + Math.sin(a) * r }
        }
      }
      inputs.push({ seq: b.seq++, cmd })
    }
    b.ws.send(JSON.stringify({ t: 'input', inputs }))
  }
}, INPUT_SEND_MS)

/** 房间里有几个人。取机器人看到的最大值 —— 个别机器人可能刚好丢了一帧 */
function roomSize() {
  return Math.max(0, ...bots.map((b) => b.peers))
}
const baseline = roomSize()

// ---------- 浏览器 ----------
let chrome = null
let profile = null
let cdp = null
let cdpSend = null
const pageErrors = []

if (OPT.browser) {
  // 上次异常退出残留的 Chromium 会一直占 CPU，直接把这次的帧时间读歪。
  // shot.mjs 里那条注释说的就是这个，同样别删。
  spawnSync('pkill', ['-9', '-f', 'nbsg-perf-'])
  profile = mkdtempSync(join(tmpdir(), 'nbsg-perf-'))
  chrome = spawn(findChromium(), [
    '--headless=new',
    '--remote-debugging-port=9335',
    `--user-data-dir=${profile}`,
    '--no-first-run', '--hide-scrollbars',
    // WebGL 必须能用，否则 Phaser 退回 Canvas 渲染器，量的不是玩家跑的那条路。
    ...(OPT.swiftshader
      ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
      : ['--use-gl=angle', '--use-angle=metal']),
    // **必须解掉 vsync 上限。** 不解的话 rAF 的间隔被量化成 16.67ms 的整数倍
    // （基线量出来是 66.7 / 83.9 / 150.0，全是整数倍），分辨率比我们要看的
    // 改善幅度还粗，改完一轮读数一动不动。解掉之后帧时间就是「一帧真实花了多久」。
    '--disable-gpu-vsync', '--disable-frame-rate-limit',
    '--window-size=1280,720',
    'about:blank',
  ], { stdio: 'ignore' })

  const page = await (async () => {
    for (let i = 0; i < 40; i++) {
      try {
        const list = await (await fetch('http://127.0.0.1:9335/json/list')).json()
        const p = list.find((t) => t.type === 'page')
        if (p) return p
      } catch { /* 还没起来 */ }
      await sleep(250)
    }
    throw new Error('CDP 连不上')
  })()

  cdp = new WebSocket(page.webSocketDebuggerUrl, { maxPayload: 64 * 1024 * 1024 })
  await new Promise((res) => cdp.once('open', res))
  let msgId = 0
  const pending = new Map()
  cdp.on('message', (raw) => {
    const m = JSON.parse(raw.toString())
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      pageErrors.push(`${d.text} ${d.exception?.description ?? ''}`.trim())
    }
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) {
      pageErrors.push(`console.${m.params.type}: ` + m.params.args
        .map((a) => a.description ?? String(a.value)).join(' '))
    }
  })
  cdpSend = (method, params = {}) => {
    const id = ++msgId
    return new Promise((res) => { pending.set(id, res); cdp.send(JSON.stringify({ id, method, params })) })
  }
  await cdpSend('Runtime.enable')
  await cdpSend('Page.enable')
  await cdpSend('Page.navigate', { url: httpBase })

  const evaluate = async (expr) => {
    const r = await cdpSend('Runtime.evaluate', {
      expression: expr, returnByValue: true, awaitPromise: true, userGesture: true,
    })
    if (r.result?.exceptionDetails) throw new Error(`求值异常：${r.result.exceptionDetails.text}`)
    return r.result?.result?.value
  }
  // 等**入场按钮解禁**，不是等表单出现。表单是静态 HTML，导航后立刻就在，
  // 而 submit 监听要等 bundle 跑完才装上（client/main.ts:94 那一行就是
  // 「监听装好了，现在才允许点」）。等表单的话会在监听装好之前 requestSubmit，
  // 什么都不会发生 —— 这一条踩过，表现是「浏览器没进房间」。
  let ready = false
  for (let i = 0; i < 160; i++) {
    const btn = await evaluate('(() => { const b = document.getElementById("join-submit"); return b ? !b.disabled : false })()')
    if (btn) { ready = true; break }
    await sleep(250)
  }
  if (!ready) throw new Error('入场页的脚本没跑起来（等了 40 秒）')
  await evaluate(`
    (() => {
      document.getElementById('nickname').value = '真人';
      const sel = document.querySelector('[name="cls"][value="jianshi"]') || document.getElementById('cls');
      if (sel) { if (sel.type === 'radio') sel.checked = true; else sel.value = 'jianshi'; }
      const f = document.getElementById('join');
      f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', {cancelable:true}));
      return 1;
    })()
  `)
  // 轮询等它进房，不死等固定毫秒 —— 机器一忙（这脚本本身就在压 CPU）
  // Phaser 启动加握手很容易超过任何一个拍出来的数
  // 从机器人看到的快照里数人 —— 远端模式下读不到 room。
  // 基准是浏览器进来之前那个数，而不是 OPT.bots：远端房间里可能本来就有人
  for (let i = 0; i < 160; i++) {
    if (roomSize() > baseline) break
    await sleep(250)
  }
  if (roomSize() <= baseline) throw new Error('浏览器没进房间（等了 40 秒）')
  console.log(`浏览器已进房：${roomSize()} 人`)

  // 两个采样器。
  //
  // 帧时间：**自己数 rAF**，不读 Phaser 的 actualFps —— 那是带启动成本的滑动平均，
  // 会把一次几百毫秒的长帧摊到之后好几秒里，正好抹掉我们要找的东西。
  //
  // 长任务：`PerformanceObserver` 的 longtask 是「主线程被一口气占住超过 50ms」，
  // 也就是玩家说的那个「卡」本身。它比帧时间更贴我们改的东西 —— 无头下走的是
  // SwiftShader 软件光栅化，帧时间里有一大块是填充率，而对象创建、DOM 重排、
  // JSON 解析这些我们真正在削的成本，全都落在长任务里。
  await evaluate(`
    (() => {
      window.__frames = [];
      const tick = (t) => { window.__frames.push(t); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      window.__long = [];
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__long.push(e.duration);
      }).observe({ entryTypes: ['longtask'] });
      return 1;
    })()
  `)
  globalThis.__evaluate = evaluate
}

// ---------- 测量窗口 ----------
// 预热 3 秒：等 Phaser 把纹理烤完、等机器人散开、等 JIT 热起来。
// 不预热的话第一个窗口量到的是启动成本。
console.log('预热 3s...')
await sleep(3000)

if (OPT.browser) {
  await globalThis.__evaluate('(() => { window.__frames.length = 0; window.__long.length = 0; return 1 })()')
  if (OPT.profile) {
    await cdpSend('Profiler.enable')
    // 采样间隔给 200µs（默认 1000µs）。一帧才 60ms，默认采样率下每帧只有
    // 六十来个样本，分不出「谁是大头」
    await cdpSend('Profiler.setSamplingInterval', { interval: 200 })
    await cdpSend('Profiler.start')
  }
}
// 本机模式下直接读 room.tick：那是**服务端真实的**推进速度，不掺投递抖动。
// 远端模式读不到 room，只能退回「机器人收到的 tick 号 ÷ 墙钟」——
// 那个数在链路排队时会偏低，但线上恰恰就是要看这个（收不到就是收不到）
const roomTick0 = h ? h.room.tick : null
for (const b of bots) {
  b.counting = true
  // 线上排队的是**压缩后**的字节。ws 交给回调的 payload 已经解压过了，
  // 所以量线路上的量只能问 TCP socket 自己。开了 permessage-deflate 之后
  // 这两个数会差好几倍，而只有前者受上行带宽的限
  b.wire0 = wireBytes(b)
}
const cpu0 = process.cpuUsage()
const wall0 = performance.now()

console.log(`测量 ${OPT.seconds}s...`)
await sleep(OPT.seconds * 1000)

const wallMs = performance.now() - wall0
const roomTick1 = h ? h.room.tick : null
const cpu = process.cpuUsage(cpu0)
for (const b of bots) {
  b.counting = false
  b.wire = Math.max(0, wireBytes(b) - b.wire0)
}

// 服务端实际 tick 频率。取所有机器人的中位数，个别机器人的调度抖动不该定结论
const hzs = bots
  .filter((b) => b.firstTick !== null && b.lastTick > b.firstTick)
  .map((b) => ((b.lastTick - b.firstTick) * 1000) / (b.lastAt - b.firstAt))
  .sort((a, b) => a - b)
const deliveredHz = pct(hzs, 0.5)
const tickHz = roomTick0 !== null && roomTick1 !== null
  ? ((roomTick1 - roomTick0) * 1000) / wallMs
  : deliveredHz

const live = bots.filter((b) => b.id !== null)
const msgsPerSec = live.reduce((s, b) => s + b.msgs, 0) / live.length / (wallMs / 1000)
const kbPerSec = live.reduce((s, b) => s + b.wire, 0) / live.length / (wallMs / 1000) / 1024
const rawKbPerSec = live.reduce((s, b) => s + b.raw, 0) / live.length / (wallMs / 1000) / 1024
const ratio = kbPerSec > 0 ? rawKbPerSec / kbPerSec : 1
const cpuPct = ((cpu.user + cpu.system) / 1000 / wallMs) * 100

// 快照到达间隔。标称 50ms —— 偏离得越厉害，插值越没法把运动摊平。
// `挤` 数的是「间隔 < 5ms」的那些：两帧几乎同时到达，正是 spec §3.1 里
// 「150ms 的运动被压进 1ms 时间轴」的现场。
const gaps = live.flatMap((b) => b.gaps).sort((a, b) => a - b)
const gap = {
  p50: pct(gaps, 0.5), p95: pct(gaps, 0.95), max: gaps.at(-1) ?? NaN,
  bunched: gaps.filter((g) => g < 5).length,
  n: gaps.length,
}

let frame = { p50: NaN, p95: NaN, max: NaN, n: 0 }
let block = { count: 0, totalMs: 0, perSec: 0 }
if (OPT.browser) {
  const stamps = await globalThis.__evaluate('JSON.stringify(window.__frames)')
  const ts = JSON.parse(stamps)
  const deltas = []
  for (let i = 1; i < ts.length; i++) deltas.push(ts[i] - ts[i - 1])
  deltas.sort((a, b) => a - b)
  frame = {
    p50: pct(deltas, 0.5), p95: pct(deltas, 0.95),
    max: deltas.at(-1) ?? NaN, n: deltas.length,
  }
  const longs = JSON.parse(await globalThis.__evaluate('JSON.stringify(window.__long)'))
  block = {
    count: longs.length,
    totalMs: longs.reduce((s, d) => s + d, 0),
    // 「每秒有多少毫秒主线程是被占住的」。1000 就是完全卡死
    perSec: (longs.reduce((s, d) => s + d, 0) / wallMs) * 1000,
  }
}

// ---------- 报表 ----------
const rows = [
  ['服务端 tick 频率', `${tickHz.toFixed(2)} Hz`, `≥ ${OPT.tickHzMin}`, tickHz >= OPT.tickHzMin],
  ['快照送达频率', `${deliveredHz.toFixed(2)} Hz`, `≥ ${OPT.tickHzMin}`, deliveredHz >= OPT.tickHzMin],
  ['进程 CPU（含机器人）', `${cpuPct.toFixed(0)} %`, '仅趋势', true],
  ['每客户端入站（线路）', `${msgsPerSec.toFixed(0)} 条/s  ${kbPerSec.toFixed(1)} KB/s`,
    `≤ ${OPT.kbMax} KB/s`, kbPerSec <= OPT.kbMax],
  ['解压后 / 压缩率', `${rawKbPerSec.toFixed(1)} KB/s  ${ratio.toFixed(1)}×`, '仅趋势', true],
  ['快照到达间隔 p50/p95', `${gap.p50.toFixed(0)} / ${gap.p95.toFixed(0)} ms`,
    `p95 ≤ ${OPT.gapP95Max}`, gap.p95 <= OPT.gapP95Max],
  // 「挤在一起」自从插值时间轴换成服务器 tick（spec §3.1）之后**不再造成瞬移**，
  // 所以它降级成诊断项。留着是因为它仍然说明客户端在成批地收到旧数据 ——
  // 那会影响射程判定的新鲜度（RANGE_SLACK 就是为它留的余量）。
  // 开压缩本身也会带来一些：zlib 走线程池，两个 tick 的快照可能被连着写出去。
  ['到达间隔 max / 挤在一起', `${gap.max.toFixed(0)} ms / ${gap.bunched} 次`, '仅趋势', true],
]
if (OPT.browser) {
  rows.push(
    ['浏览器帧时间 p50', `${frame.p50.toFixed(1)} ms`, '仅趋势', true],
    ['浏览器帧时间 p95', `${frame.p95.toFixed(1)} ms`, `≤ ${OPT.frameP95Max}`, frame.p95 <= OPT.frameP95Max],
    ['浏览器帧时间 max', `${frame.max.toFixed(1)} ms`, '仅趋势', true],
    ['主线程被占住', `${block.perSec.toFixed(0)} ms/s（${block.count} 次长任务）`,
      `≤ ${OPT.blockMax} ms/s`, block.perSec <= OPT.blockMax],
  )
}

console.log('')
console.log(`人数 ${roomSize()}   窗口 ${(wallMs / 1000).toFixed(1)}s   ` +
  `帧样本 ${frame.n}   标称 tick ${TICK_RATE}Hz`)
console.log('─'.repeat(62))
for (const [name, value, limit, ok] of rows) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(22)} ${value.padEnd(22)} ${limit}`)
}
console.log('─'.repeat(62))

if (OPT.profile) {
  const r = await cdpSend('Profiler.stop')
  const prof = r.result?.profile
  // V8 的 profile 是「节点树 + 命中计数」。自身耗时 = 该节点被采样命中的次数
  // × 采样间隔；不累加子节点，所以看到的就是「这个函数自己在烧 CPU」
  const byNode = new Map(prof.nodes.map((n) => [n.id, n]))
  const hits = new Map()
  for (const n of prof.nodes) {
    if (!n.hitCount) continue
    const f = n.callFrame
    const key = `${f.functionName || '(匿名)'}  ${(f.url || '').split('/').pop()}:${f.lineNumber + 1}`
    hits.set(key, (hits.get(key) ?? 0) + n.hitCount)
  }
  const totalHits = [...hits.values()].reduce((s, v) => s + v, 0)
  console.log('')
  console.log(`--- CPU profile 自身耗时前 20（共 ${totalHits} 个样本）---`)
  for (const [key, n] of [...hits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    console.log(`${((n / totalHits) * 100).toFixed(1).padStart(5)}%  ${key}`)
  }
  void byNode
}

if (pageErrors.length) {
  console.log('--- 页面异常 ---')
  for (const e of [...new Set(pageErrors)].slice(0, 10)) console.log(e)
}

const failed = rows.filter(([, , , ok]) => !ok).length

// ---------- 收摊 ----------
clearInterval(botTimer)
for (const b of bots) b.ws.close()
if (cdp) cdp.close()
if (chrome) chrome.kill()
if (h) await h.close()
await sleep(400)
if (profile) {
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
}
process.exit(failed || pageErrors.length ? 1 : 0)
