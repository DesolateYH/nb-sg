// 断线重连的**真实浏览器**检查。第 2 轮的验收脚本。
//
// 为什么要单独一个：这一轮要的东西全是「网断了之后界面该变成什么样、
// 手上的操作该不该算数」，纯函数单测答不了「遮罩真的挡住了那颗买按钮吗」，
// 截图也答不了「接回来之后有没有把断线时攒的买卖补发出去」。所以这里走完整条路：
// 真实构建产物 + 真实服务端（中途真的关掉再起回来）+ 真实鼠标键盘事件，
// 每一步都断言真实 DOM / 场景状态，任何一条不成立就以非零退出码结束。
//
// 走的路线：
//   入场 → 量定时器迟到与消息间隔（MSG_IDLE_MS / IDLE_LATE_MS 的实测依据）
//   → 在线时没有遮罩 → 真实点击买一次金创药 → 关掉服务端
//   → 遮罩出现、最后一帧还在、战斗/交易/物品操作全部落空
//   → 服务端起回来 → 自动接回、没有重复购买也没有补发施法
//   → 同凭据被别人占住 → 终止自动重试、给出手动入口 → 点「重试」回到在线
//
// 用法：npx tsx scripts/reconnect-check.mjs [--build=off] [--keep]
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import { startServer } from '../server/index.ts'
import { findChromium } from './lib/chromium.mjs'
import { IDLE_CHECK_MS, IDLE_LATE_MS, MSG_IDLE_MS } from '../client/net/idleWatch.ts'
import { MERCHANT, STOCK } from '../shared/npc.ts'
import { PROTOCOL_VERSION } from '../shared/protocol.ts'
import { RECONNECT_DELAYS_MS } from '../shared/constants.ts'

const argv = process.argv.slice(2)
const CHROME = findChromium()
const CDP_PORT = 9337
// **端口写死**：中途要把服务端关掉再用同一个端口起回来，客户端才可能自己接回
const GAME_PORT = 3218

spawnSync('pkill', ['-9', '-f', 'nbsg-recon-'])
const profile = mkdtempSync(join(tmpdir(), 'nbsg-recon-'))
const dbDir = mkdtempSync(join(tmpdir(), 'nbsg-recondb-'))
const DB = join(dbDir, 'sg.db')

if (!argv.includes('--build=off')) {
  const t0 = Date.now()
  const r = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
  console.log(`已重新构建（${Date.now() - t0}ms）`)
}

let h = await startServer(GAME_PORT, DB)

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${CDP_PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run', '--hide-scrollbars',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,800',
  'about:blank',
], { stdio: 'ignore' })

const failures = []
const pageErrors = []

async function cdpPage() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page
    } catch { /* 还没起来 */ }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('CDP 连不上')
}

const page = await cdpPage()
const ws = new WebSocket(page.webSocketDebuggerUrl, { maxPayload: 64 * 1024 * 1024 })
await new Promise((res) => ws.once('open', res))

let msgId = 0
const pending = new Map()
ws.on('message', (raw) => {
  const m = JSON.parse(raw.toString())
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails
    pageErrors.push(`${d.text} ${d.exception?.description ?? ''}`.trim())
  }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    pageErrors.push('console.error: ' + m.params.args
      .map((a) => a.description ?? String(a.value)).join(' '))
  }
})
function send(method, params = {}) {
  const id = ++msgId
  return new Promise((res) => { pending.set(id, res); ws.send(JSON.stringify({ id, method, params })) })
}
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', {
    expression: expr, returnByValue: true, awaitPromise: true, userGesture: true,
  })
  if (r.result?.exceptionDetails) {
    throw new Error(`求值异常：${r.result.exceptionDetails.text} `
      + `${r.result.exceptionDetails.exception?.description ?? ''}`)
  }
  return r.result?.result?.value
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function must(ok, what, detail = '') {
  if (ok) { console.log(`  ✓ ${what}`); return true }
  failures.push(`${what}${detail ? ` —— ${detail}` : ''}`)
  console.log(`  ✗ ${what}${detail ? ` —— ${detail}` : ''}`)
  return false
}
function step(name) { console.log(`--- ${name} ---`) }

/** 遮罩此刻的真实 DOM 状态 */
async function mask() {
  return JSON.parse(await evaluate(`
    (() => {
      const el = document.getElementById('conn-mask');
      const vis = (e) => !!e && getComputedStyle(e).display !== 'none';
      const r = el ? el.getBoundingClientRect() : null;
      return JSON.stringify({
        exists: !!el,
        visible: vis(el),
        title: document.getElementById('conn-mask-title')?.textContent ?? null,
        detail: document.getElementById('conn-mask-detail')?.textContent ?? null,
        note: document.getElementById('conn-mask-note')?.textContent ?? null,
        retryBtn: vis(document.getElementById('conn-retry')?.parentElement),
        rect: r ? [Math.round(r.width), Math.round(r.height)] : null,
        // 屏幕正中此刻最上面的是谁 —— 遮罩挡不挡得住底下的东西看这一条
        topAtCenter: (() => {
          const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
          return e ? e.tagName + '#' + (e.id || '') : '无';
        })(),
      });
    })()
  `))
}

/** 场景与连接此刻的状态 */
async function scene() {
  return JSON.parse(await evaluate(`
    (() => {
      const g = window.__game;
      const s = g.scene.getScene('game');
      const cam = s.cameras.main;
      return JSON.stringify({
        online: s.conn.online,
        phase: s.conn.state.phase,
        attempt: s.conn.state.attempt,
        maxGapMs: Math.round(s.conn.maxGapMs),
        objects: s.children.list.length,
        cam: [Math.round(cam.scrollX), Math.round(cam.scrollY)],
        me: [Math.round(s.recon.local.x), Math.round(s.recon.local.y)],
        hp: Math.round(s.recon.local.hp),
        canvas: [g.canvas.width, g.canvas.height],
        outbox: s.outbox.length,
        seq: s.seq,
        menuOpen: !document.getElementById('menu').hidden,
      });
    })()
  `))
}

/** 页面往服务器发过的每一条（安装在任何页面脚本之前，见下面的 addScriptToEvaluate） */
async function sentSince(mark) {
  return JSON.parse(await evaluate(`JSON.stringify(window.__sent.slice(${mark}))`))
}
async function sentCount() {
  return await evaluate('window.__sent.length')
}

async function click(x, y, button = 'left') {
  const common = { x, y, button, clickCount: 1, buttons: button === 'right' ? 2 : 1 }
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...common })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...common })
}
/** 按元素当前位置点下去（**真实鼠标事件**，不是 el.click()）。返回是否点到了 */
async function clickSelector(sel) {
  const box = await evaluate(`
    (() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return 'no-el';
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return 'hidden';
      return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    })()
  `)
  if (box === 'no-el' || box === 'hidden') return false
  const c = JSON.parse(box)
  await click(c.x, c.y)
  await sleep(350)
  return true
}
async function key(code, keyName) {
  const vk = keyName.length === 1 ? keyName.toUpperCase().charCodeAt(0) : 0
  await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: keyName, windowsVirtualKeyCode: vk })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: keyName, windowsVirtualKeyCode: vk })
}
async function shot(path) {
  const r = await send('Page.captureScreenshot', { format: 'png' })
  const b64 = r.result?.data ?? r.result?.result?.data
  if (!b64) { must(false, `截图 ${path}`); return }
  writeFileSync(path, Buffer.from(b64, 'base64'))
  console.log(`  截图 ${path}`)
}

await send('Runtime.enable')
await send('Page.enable')
// **必须在页面脚本之前装**：要录的是客户端发出去的每一条，晚一步就漏掉 join
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    window.__sent = [];
    const orig = WebSocket.prototype.send;
    WebSocket.prototype.send = function (d) {
      try { window.__sent.push(String(d)); } catch (e) { /* 录不上就算了 */ }
      return orig.call(this, d);
    };
  `,
})
await send('Page.navigate', { url: `http://127.0.0.1:${GAME_PORT}/` })
await sleep(1500)

// ---------- 入场 ----------
step('入场')
await evaluate(`
  (() => {
    document.getElementById('nickname').value = '张翼德';
    const f = document.getElementById('join');
    f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', {cancelable:true}));
    return 1;
  })()
`)
const p = await (async () => {
  for (let i = 0; i < 240; i++) {
    const first = [...h.room.players.values()][0]
    if (first) return first
    await sleep(250)
  }
  throw new Error('玩家没进房间（等了 60 秒）')
})()
await sleep(1200)
const token = await evaluate(`localStorage.getItem('sg_token')`)
must(typeof token === 'string' && token.length > 0, '拿到了角色凭据')
{
  const s = await scene()
  must(s.online === true && s.phase === 'online', '入场之后就是在线', JSON.stringify(s))
}

// ---------- 期限的实测依据 ----------
step('量：前台定时器的迟到 + 两条服务器消息之间的间隔')
{
  // 游戏正在跑（SwiftShader 软件光栅化，每帧几十毫秒），这就是 IDLE_LATE_MS
  // 要容忍的那种负载。量的是 Connection 用的那同一个 setTimeout(1000)
  const lateMax = await evaluate(`
    (async () => {
      let worst = 0;
      for (let i = 0; i < 6; i++) {
        const due = performance.now() + ${IDLE_CHECK_MS};
        await new Promise((r) => setTimeout(r, ${IDLE_CHECK_MS}));
        worst = Math.max(worst, performance.now() - due);
      }
      return Math.round(worst * 10) / 10;
    })()
  `)
  console.log(`  前台 ${IDLE_CHECK_MS}ms 定时器的最大迟到：${lateMax}ms`)
  must(lateMax < IDLE_LATE_MS,
    `前台迟到远小于 IDLE_LATE_MS(${IDLE_LATE_MS}ms) —— 否则正常玩着就会被当成「页面被冻住」`,
    `实测 ${lateMax}ms`)
  const s = await scene()
  console.log(`  这段时间里两条服务器消息之间的最大间隔：${s.maxGapMs}ms`)
  must(s.maxGapMs * 4 < MSG_IDLE_MS,
    `真实页面上的消息间隔离 MSG_IDLE_MS(${MSG_IDLE_MS}ms) 还有四倍以上余量`,
    `实测最大 ${s.maxGapMs}ms`)
}

// ---------- 在线时不该有遮罩 ----------
step('在线时没有遮罩挡路')
{
  const m = await mask()
  must(m.exists, '遮罩那块 DOM 建出来了')
  must(!m.visible, '在线时不显示', JSON.stringify(m))
  must(!m.topAtCenter.includes('conn-mask'), '屏幕中央顶上的不是遮罩', m.topAtCenter)
}

// ---------- 真实点击买一次 ----------
step('走到货郎面前，真实点击买一次金创药')
p.x = MERCHANT.x
p.y = MERCHANT.y + 20
p.wuzhu = 1000
await sleep(600)
const beforeBuy = p.wuzhu
await clickSelector('#taskbar [data-open="shop"]')
must((await scene()).menuOpen, '商店页开着')
const bought = await clickSelector('[data-buy="jinchuangyao"][data-count="1"]')
must(bought, '点到了「买 1」')
await sleep(600)
const afterBuy = p.wuzhu
must(afterBuy === beforeBuy - STOCK.jinchuangyao,
  `买成了一次（五铢 ${beforeBuy} → ${afterBuy}）`, `期望 ${beforeBuy - STOCK.jinchuangyao}`)

// ---------- 服务端下线 ----------
step('关掉服务端 → 遮罩出现、最后一帧还在、操作全部落空')
const before = await scene()
const sentMark = await sentCount()
await h.close()

const offline = await (async () => {
  for (let i = 0; i < 40; i++) {
    const m = await mask()
    if (m.visible) return m
    await sleep(250)
  }
  return await mask()
})()
must(offline.visible, '遮罩出现了', JSON.stringify(offline))
must(String(offline.title).includes('重连') || String(offline.title).includes('接回'),
  '遮罩说的是正在重连', String(offline.title))
must(String(offline.note).includes('不能战斗'), '遮罩写明了为什么点不动', String(offline.note))
must(offline.topAtCenter.includes('conn-mask'), '屏幕中央顶上的是遮罩', offline.topAtCenter)
await shot('/tmp/nbsg-mask-desktop-retry.png')

{
  const s = await scene()
  must(s.online === false, '连接状态是不在线', s.phase)
  // **最后画面还在**：画布还在、场景对象一个没掉、摄像机与人都停在原处
  // 显示对象数留一点余量：系统提示是按自己的计时器到期消失的（Phaser 的
  // 计时器不受 update 提前返回影响），断线那几秒里正好到期一两条很正常
  must(Math.abs(s.objects - before.objects) <= 4 && s.canvas[0] === before.canvas[0],
    '画面还是断线前那一帧（显示对象数与画布尺寸没变）',
    `${before.objects}/${before.canvas} → ${s.objects}/${s.canvas}`)
  must(s.cam[0] === before.cam[0] && s.cam[1] === before.cam[1],
    '摄像机停在原处', `${before.cam} → ${s.cam}`)
}

// 战斗：右键点地 + 按技能键 + 按 D 吃药
{
  const s0 = await scene()
  await click(300, 400, 'right')
  await key('Digit1', '1')
  await key('KeyD', 'd')
  await key('KeyC', 'c')
  await sleep(800)
  const s1 = await scene()
  must(s1.me[0] === s0.me[0] && s1.me[1] === s0.me[1],
    '右键点地不再让角色跑起来', `${s0.me} → ${s1.me}`)
  must(s1.outbox === 0, '输入一条都没往 outbox 里攒', String(s1.outbox))
  must(s1.seq === s0.seq, '固定步进的 seq 停住了', `${s0.seq} → ${s1.seq}`)
}
// 交易：商店页那颗「买 1」还在原位，点下去应该被遮罩吃掉
{
  const clicked = await clickSelector('[data-buy="jinchuangyao"][data-count="1"]')
  must(clicked, '「买 1」按钮还在页面上（菜单没被清掉，画面保持原样）')
  const n = await sentCount()
  must(n === sentMark, '断线期间一条消息都没发出去', `多出了 ${n - sentMark} 条`)
}
// 物品 / 菜单：任务栏按钮点不动
{
  await clickSelector('#taskbar [data-open="bag"]')
  const s = await scene()
  must(s.menuOpen === true, '菜单还停在断线那一刻的商店页，没被点开成背包页')
}

// ---------- 服务端回来 ----------
step('服务端起回来 → 自动接回，不重放断线期间的操作')
h = await startServer(GAME_PORT, DB)
const back = await (async () => {
  const deadline = Date.now() + RECONNECT_DELAYS_MS.reduce((a, b) => a + b, 0) + 5000
  while (Date.now() < deadline) {
    const s = await scene()
    if (s.online) return s
    await sleep(300)
  }
  return await scene()
})()
must(back.online === true, '自己接回来了，没让玩家动手', JSON.stringify(back))
{
  const m = await mask()
  must(!m.visible, '遮罩收了')
}
const me2 = [...h.room.players.values()][0]
must(me2 !== undefined, '服务端这边也有这个角色了')
must(me2 && me2.wuzhu === afterBuy,
  `五铢还是买过一次之后那个数（${afterBuy}）—— 没有重复购买`, `实际 ${me2?.wuzhu}`)
{
  const after = await sentSince(sentMark)
  const kinds = after.map((s) => { try { return JSON.parse(s).t } catch { return '?' } })
  must(!after.some((s) => s.includes('"shopBuy"')),
    '接回之后没有把断线时那次点击补发成购买', kinds.join(','))
  must(!after.some((s) => s.includes('"type":"cast"')),
    '接回之后没有补发施法', kinds.join(','))
  must(kinds[0] === 'join', '接回之后的第一条是 join', String(kinds[0]))
  const s = await scene()
  must(s.seq < 200, '序号从头开始算（新连接的服务端去重游标是 -1）', `seq=${s.seq}`)
}

// ---------- 重复登录：终止自动重试 ----------
step('同一个角色被别处占住 → 终止自动重试，给手动入口')
let squatter = null
{
  await evaluate(`(() => { window.__game.scene.getScene('game').conn.ws.close(); return 1 })()`)
  // 等服务端把这条连接清掉，再用同一个凭据把角色占住
  for (let i = 0; i < 100 && h.room.clients.size > 0; i++) await sleep(20)
  squatter = new WebSocket(`ws://127.0.0.1:${GAME_PORT}`)
  await new Promise((res) => squatter.once('open', res))
  squatter.send(JSON.stringify({ t: 'join', nickname: '占位', cls: 'jianshi', token, ver: PROTOCOL_VERSION }))
  await new Promise((res) => squatter.once('message', res))
  must(h.room.clients.size === 1, '角色已经被另一条连接占住')

  const stopped = await (async () => {
    for (let i = 0; i < 60; i++) {
      const s = await scene()
      if (s.phase === 'stopped') return s
      await sleep(300)
    }
    return await scene()
  })()
  must(stopped.phase === 'stopped', '客户端停下来了，不再自动重试', JSON.stringify(stopped))
  const m = await mask()
  must(m.visible, '遮罩还盖着')
  must(String(m.detail).includes('别处登录'), '遮罩照抄服务端给的原因', String(m.detail))
  must(m.retryBtn, '给了手动入口（重试 / 返回入场页）')
  await shot('/tmp/nbsg-mask-desktop-stop.png')

  // **真的不再试了**：盯三秒，服务端这边不该再多出连接
  const n0 = h.room.clients.size
  await sleep(3000)
  must(h.room.clients.size === n0, '三秒内没有再发起任何一次建连',
    `${n0} → ${h.room.clients.size}`)
  must(typeof (await evaluate(`localStorage.getItem('sg_token')`)) === 'string',
    '终止之后角色凭据仍然留着')
}

// ---------- 触屏视口下的遮罩 ----------
step('触屏视口（390×844）下的遮罩')
{
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
    screenOrientation: { angle: 0, type: 'portraitPrimary' },
  })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await sleep(800)
  const m = await mask()
  must(m.visible, '窄屏上遮罩照样在')
  // 面板不能被挤出屏幕：宽度收在视口之内，否则手机上按钮点不着
  must(m.rect[0] <= 390 && m.rect[1] <= 844, '遮罩铺满且没溢出视口', JSON.stringify(m.rect))
  must(m.retryBtn, '窄屏上手动入口还在')
  await shot('/tmp/nbsg-mask-touch-stop.png')
  // 点按钮走的是真实鼠标事件，量完就把视口换回来
  await send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await send('Emulation.clearDeviceMetricsOverride')
  await sleep(600)
}

// ---------- 手动重试 ----------
step('点「重试」→ 回到在线')
{
  squatter.close()
  for (let i = 0; i < 100 && h.room.clients.size > 0; i++) await sleep(20)
  await clickSelector('#conn-retry')
  const s = await (async () => {
    for (let i = 0; i < 60; i++) {
      const cur = await scene()
      if (cur.online) return cur
      await sleep(300)
    }
    return await scene()
  })()
  must(s.online === true, '手动重试之后回到在线', JSON.stringify(s))
  must(!(await mask()).visible, '遮罩收了')
}

// ---------- 收尾 ----------
if (pageErrors.length > 0) {
  console.log('--- 页面里的异常 ---')
  for (const e of pageErrors.slice(0, 10)) console.log(e)
  failures.push(`页面里抛了 ${pageErrors.length} 个异常`)
}

ws.close()
chrome.kill()
await h.close()
await sleep(400)
if (!argv.includes('--keep')) {
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
  try { rmSync(dbDir, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
}

if (failures.length > 0) {
  console.log(`\n✗ ${failures.length} 条不成立：`)
  for (const f of failures) console.log(`  - ${f}`)
  process.exit(1)
}
console.log('\n✓ 全部通过')
process.exit(0)
