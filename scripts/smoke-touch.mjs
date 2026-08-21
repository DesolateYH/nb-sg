// 端到端：真服务器 + 真浏览器 + **真触摸事件**，验触屏这条链路整个打通。
//
// 不 mock 任何一层。摇杆推一下，方向要依次经过：
//   Touch 的量化 → moveDir 命令 → parseCommand 校验 → 服务端 stepPlayer
// 才算真的动了；只在浏览器里断言「客户端预测的位置变了」是自欺欺人，
// 所以每一条都拿**服务端的权威状态**做断言。
//
// 用法：npx tsx scripts/smoke-touch.mjs
// 退出码非 0 即失败。
import { spawn, spawnSync } from 'node:child_process'
import { startServer } from '../server/index.ts'
import { mkdtempSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'

const VIEW_W = 390
const VIEW_H = 844

function findChromium() {
  const cache = join(process.env.HOME, 'Library/Caches/ms-playwright')
  if (existsSync(cache)) {
    const dir = readdirSync(cache).filter((d) => d.startsWith('chromium-')).sort().at(-1)
    if (dir) {
      const p = join(cache, dir, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium')
      if (existsSync(p)) return p
    }
  }
  for (const p of [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ]) if (existsSync(p)) return p
  throw new Error('找不到 Chromium/Chrome')
}

const fails = []
function check(name, ok, detail) {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? `　${detail}` : ''}`)
  if (!ok) fails.push(name)
}

// 与 shot.mjs 同一条理由：被打断的残留 Chromium 会攒着占 CPU，
// 攒够了新起的那个就渲染不动
spawnSync('pkill', ['-9', '-f', 'nbsg-touch-'])
const profile = mkdtempSync(join(tmpdir(), 'nbsg-touch-'))

// 必须先 build：服务器托管的是 dist/，不 build 就跑的是上一版客户端
{
  const r = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
}

const h = await startServer(0, ':memory:')
const CHROME = findChromium()
const PORT = 9336

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run', '--disable-gpu', '--hide-scrollbars',
  `--window-size=${VIEW_W},${VIEW_H}`,
  'about:blank',
], { stdio: 'ignore' })

async function cdpPage() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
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
const pageErrors = []
const consoleLog = []
ws.on('message', (raw) => {
  const m = JSON.parse(raw.toString())
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails
    pageErrors.push(`${d.text} ${d.exception?.description ?? ''}`.trim())
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    const line = `console.${m.params.type}: ` + m.params.args
      .map((a) => a.description ?? String(a.value)).join(' ')
    consoleLog.push(line)
    if (m.params.type === 'error') pageErrors.push(line)
  }
})
function send(method, params = {}) {
  const id = ++msgId
  return new Promise((res) => { pending.set(id, res); ws.send(JSON.stringify({ id, method, params })) })
}
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
  if (r.result?.exceptionDetails) throw new Error(`求值异常：${r.result.exceptionDetails.text}`)
  return r.result?.result?.value
}

await send('Runtime.enable')
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', {
  width: VIEW_W, height: VIEW_H, deviceScaleFactor: 3, mobile: true,
  screenOrientation: { type: 'portraitPrimary', angle: 0 },
})
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
await send('Page.navigate', { url: `http://127.0.0.1:${h.port}/?touch=1` })
await new Promise((r) => setTimeout(r, 2000))

// ---------- 真触摸事件 ----------
let nextTouchId = 1
function pt(x, y, id) {
  return [{ x, y, radiusX: 8, radiusY: 8, force: 1, id }]
}
async function touchStart(x, y) {
  const id = nextTouchId++
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x, y, id) })
  return id
}
async function touchMove(x, y, id) {
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x, y, id) })
}
async function touchEnd() {
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
async function tap(x, y) {
  const id = await touchStart(x, y)
  await new Promise((r) => setTimeout(r, 80))
  await touchEnd(id)
  await new Promise((r) => setTimeout(r, 120))
}

/**
 * 进游戏。**必须轮询重试**，不能「navigate 完睡 2 秒就提交」：
 * 模块脚本还没执行完时，那个 submit 监听器尚未挂上，表单会走浏览器原生的
 * GET 提交，URL 变成 ?cls=jianshi、整页重载，后面全盘皆输。
 * 机器有负载时（比如同时在跑另一个构建）这个窗口很容易踩中。
 */
async function joinOnce() {
  await send('Page.navigate', { url: `http://127.0.0.1:${h.port}/?touch=1` })
  // 等模块真的执行完：main.ts 挂上 submit 监听器之后，表单才不会原生提交。
  // 没有现成的标志位，所以等 readyState 再多给一拍。
  for (let i = 0; i < 40; i++) {
    const ready = await evaluate(`document.readyState === 'complete' && !!document.getElementById('join')`)
    if (ready) break
    await new Promise((r) => setTimeout(r, 250))
  }
  await new Promise((r) => setTimeout(r, 500))
  await evaluate(`
    (() => {
      document.getElementById('nickname').value = '触屏甲';
      document.querySelector('[name="cls"][value="jianshi"]').checked = true;
      const f = document.getElementById('join');
      f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', {cancelable:true}));
      return 1;
    })()
  `)
  // 等服务端真的收到 join —— 以权威侧为准，不看客户端的乐观状态
  for (let i = 0; i < 40; i++) {
    if (h.room.players.size > 0) return true
    await new Promise((r) => setTimeout(r, 250))
  }
  return false
}

let p = null
for (let attempt = 1; attempt <= 3 && !p; attempt++) {
  if (await joinOnce()) p = [...h.room.players.values()][0]
  else console.log(`第 ${attempt} 次进场没成，重来`)
}
if (!p) {
  console.error('服务端：clients=', h.room.clients.size, ' players=', h.room.players.size)
  console.error('页面 console：\n' + (consoleLog.join('\n') || '（无）'))
  console.error('入场页状态：', await evaluate(`
    (() => JSON.stringify({
      url: location.href,
      formHidden: document.getElementById('join')?.hidden,
      err: document.getElementById('join-error')?.textContent,
      hasGame: !!window.__game,
      myId: window.__game?.scene?.getScene('game')?.myId ?? 'undef',
    }))()
  `))
  throw new Error('玩家没进房间')
}
console.log(`已进场：${p.cls} @ (${Math.round(p.x)}, ${Math.round(p.y)})　视口 ${VIEW_W}×${VIEW_H}`)

/**
 * 按钮坐标从页面里读，**不在脚本里复刻布局算术**——
 * 复刻一份就一定会和 client/ui/layout.ts 漂开，
 * 到时候脚本点的是空地却还报绿。
 */
const rects = JSON.parse(await evaluate(`
  (() => JSON.stringify(window.__game.scene.getScene('ui').buttonRectsForTest()))()
`))
// 五个：普攻 / 拾取 / 技能 / 药 / 话。**没有「包」是有意的**——
// 人物/背包/技能三页归 index.html 里那条 DOM 任务栏，
// 再放个 Phaser 按钮就是同一件事两个入口，还要跟任务栏抢右下角
check('UiScene 暴露出 5 个按钮矩形', rects.length === 5, rects.map((r) => r.id).join(' '))
check('按钮里没有「包」', !rects.some((r) => r.id === 'bag'))
const rectOf = (id) => rects.find((r) => r.id === id)

// ---------- 1. 摇杆移动 ----------
const x0 = p.x
const y0 = p.y
const stickId = await touchStart(90, VIEW_H - 160)
// 拖到右方满偏。dir 0 = 正东
for (let i = 1; i <= 6; i++) {
  await touchMove(90 + i * 12, VIEW_H - 160, stickId)
  await new Promise((r) => setTimeout(r, 30))
}
await new Promise((r) => setTimeout(r, 900))
const movedX = p.x - x0
const movedY = Math.abs(p.y - y0)
check('摇杆推右：服务端 x 增加 ≥ 100px', movedX >= 100,
  `Δx=${movedX.toFixed(1)} Δy=${movedY.toFixed(1)} moveDir=${p.moveDir}`)
check('推右时不该有明显纵向漂移（< 20px）', movedY < 20, `Δy=${movedY.toFixed(1)}`)

// ---------- 2. 松手即停 ----------
await touchEnd(stickId)
await new Promise((r) => setTimeout(r, 300))
const restX = p.x
await new Promise((r) => setTimeout(r, 600))
check('松手即停：moveDir 归 null 且位置不再变',
  p.moveDir === null && Math.abs(p.x - restX) < 1,
  `moveDir=${p.moveDir} Δx=${Math.abs(p.x - restX).toFixed(2)}`)

// ---------- 3. 普攻按钮自动索敌 ----------
const target = h.room.mobs.get('m1')
target.x = p.x + 50
target.y = p.y
target.dead = false
target.hp = target.maxHp
await new Promise((r) => setTimeout(r, 400)) // 等一个快照把怪送到客户端
const hpBefore = target.hp
const atk = rectOf('attack')
await tap(atk.cx, atk.cy)
await new Promise((r) => setTimeout(r, 1200))
// 不断言 targetId 还在：剑侍 12 伤 × 0.35s CD，1.2 秒足够把 40 血的竹叶青
// 打死，而服务端在目标死亡时会清掉锁定
check('普攻按钮自动锁最近的怪并打掉血',
  target.hp < hpBefore,
  `hp ${hpBefore} → ${target.hp}　已死=${target.dead}　targetId=${p.targetId}`)

// ---------- 4. 技能按钮 ----------
p.hasSkill = true
p.skillCd = 0
await new Promise((r) => setTimeout(r, 800)) // 等快照把 hasSkill 送过去
console.log('  技能前诊断:', await evaluate(`
  (() => {
    const g = window.__game.scene.getScene('game');
    return JSON.stringify({
      hasSkill: g.recon.local.hasSkill,
      skillCd: g.recon.local.skillCd,
      needsAim: g.touch ? g.touch.needsAim : 'no touch',
      touchNull: !g.touch,
    });
  })()
`))
const skill = rectOf('skill')
await tap(skill.cx, skill.cy)
await new Promise((r) => setTimeout(r, 600))
check('技能按钮放出剑荡八荒（自身圆，不需要瞄）', p.skillCd > 0,
  `skillCd=${p.skillCd.toFixed(2)}`)

// ---------- 5. 拾取按钮的上下文出现 ----------
const before = JSON.parse(await evaluate(`
  (() => JSON.stringify(window.__game.scene.getScene('ui').buttonRectsForTest().length))()
`))
h.room.drops.set('d-test', {
  id: 'd-test', itemId: 'jinchuangyao', count: 1, x: p.x + 10, y: p.y + 10, ttl: 60,
})
await new Promise((r) => setTimeout(r, 500))
const pickupVisible = await evaluate(`
  (() => {
    const s = window.__game.scene.getScene('ui');
    return s.buttonRectsForTest().length;
  })()
`)
check('掉落表里加一件后按钮集合不变（拾取是显隐不是增删）',
  before === pickupVisible, `${before} → ${pickupVisible}`)
const pick = rectOf('pickup')
await tap(pick.cx, pick.cy)
await new Promise((r) => setTimeout(r, 500))
check('拾取按钮把脚边的金创药收进背包',
  p.inventory.some((s) => s.itemId === 'jinchuangyao'),
  JSON.stringify(p.inventory))

// ---------- 6. 页面无异常 ----------
check('浏览器控制台没有异常', pageErrors.length === 0, pageErrors.slice(0, 2).join(' | '))

ws.close()
chrome.kill()
await h.close()
await new Promise((r) => setTimeout(r, 300))
try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }

if (fails.length) {
  console.error(`\n失败 ${fails.length} 项：${fails.join('、')}`)
  process.exit(1)
}
console.log('\n触屏链路全部通过')
process.exit(0)
