// 新手引导与悬赏追踪条的**真实交互**检查。
//
// 为什么要单独一个脚本：这一轮的东西全是「做了某个动作之后界面该变成什么样」，
// 而纯函数单测答不了「右键点地之后提示真的往前走了吗」，截图也答不了
// 「关掉菜单之后追踪条还在不在」。所以这里走完整条路：真实构建产物 + 真实
// 服务端 + 真实鼠标/键盘事件（CDP 的 Input.dispatch*Event），每一步都断言
// 真实 DOM 状态，任何一条不成立就以非零退出码结束。
//
// 走的路线（与方案第 4 轮验收一一对应）：
//   新角色入场看到第一条 → 真实输入推进（移动 / 普攻 / 背包）→ 关菜单后
//   追踪条仍在 → 接下悬赏后追踪条报进度 → 点「查看位置」开图并看到高亮 →
//   够数后按钮变「回木牌交差」→ 跳过 → 设置页重看 → 老角色重连不重走引导
//
// 用法：npx tsx scripts/guide-check.mjs [--build=off] [--keep]
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import { startServer } from '../server/index.ts'
import { findChromium } from './lib/chromium.mjs'
import { Y_SCALE } from '../client/render/project.ts'
import { guideText, guideKeyOf } from '../client/ui/guide.ts'
import { CAST, SKILL_BAR_BOTTOM } from '../client/ui/hudLayout.ts'
import { SLOT_H } from '../client/render/skillBar.ts'
import { BOUNTIES } from '../shared/bounty.ts'

const argv = process.argv.slice(2)
const CHROME = findChromium()
const PORT = 9335

// 先清掉上次异常退出残留的 Chromium（同 shot.mjs：残留的进程会占着 CPU，
// 攒几个之后新起的那个渲染不动，表现成「脚本莫名超时」）
spawnSync('pkill', ['-9', '-f', 'nbsg-guide-'])
const profile = mkdtempSync(join(tmpdir(), 'nbsg-guide-'))

// **先构建。** 服务器托管的是 dist/，改了 client/ 不 build 的话这个检查验的是
// 上一版产物 —— 那正是它最没用的时候
if (!argv.includes('--build=off')) {
  const t0 = Date.now()
  const r = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
  console.log(`已重新构建（${Date.now() - t0}ms）`)
}

const h = await startServer(0, ':memory:')

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run', '--hide-scrollbars',
  // 和 shot.mjs 同一套：让 WebGL 真的可用，走玩家实际走的那条渲染路径
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,800',
  'about:blank',
], { stdio: 'ignore' })

const failures = []
const pageErrors = []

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

/**
 * 等某个状态出现。
 *
 * **不能 sleep 一个固定毫秒数就断言。** 客户端是 20Hz 收快照、按 rAF 出帧，
 * 而无头浏览器走的是 SwiftShader 软件光栅化，机器一忙（同时在跑构建或测试）
 * 一帧要几十毫秒 —— 死等一个数出来的失败读起来像功能坏了，实际只是慢。
 */
async function waitQuest(pred, ms = 4000) {
  let last = null
  for (let i = 0; i * 200 < ms; i++) {
    last = await quest()
    if (pred(last)) return last
    await sleep(200)
  }
  return last
}

/** 一条断言。失败只记账不中断 —— 后面几步往往还能验出别的问题 */
function must(ok, what, detail = '') {
  if (ok) {
    console.log(`  ✓ ${what}`)
    return true
  }
  failures.push(`${what}${detail ? ` —— ${detail}` : ''}`)
  console.log(`  ✗ ${what}${detail ? ` —— ${detail}` : ''}`)
  return false
}
function step(name) {
  console.log(`--- ${name} ---`)
}

await send('Runtime.enable')
await send('Page.enable')
await send('Page.navigate', { url: `http://127.0.0.1:${h.port}/` })
await sleep(1500)

// ---------- 入场 ----------
step('新角色入场')
await evaluate(`
  (() => {
    document.getElementById('nickname').value = '关平';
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
await sleep(900)

/**
 * 角色凭据。**不是 PlayerNet.id** —— 那个每次连接都换一个，而引导记录要跟着
 * 角色走（见 CLAUDE.md 里关于 players.id 与 PlayerNet.id 的那条）。
 * 客户端把它存在 sg_token 里，引导偏好的键就是从它算出来的。
 */
const token = await evaluate(`localStorage.getItem('sg_token')`)
if (typeof token !== 'string' || token.length === 0) {
  console.error('读不到 sg_token，后面的偏好断言没法做')
  process.exit(1)
}

/** 追踪条与引导提示此刻的真实 DOM 状态 */
async function quest() {
  const raw = await evaluate(`
    (() => {
      const vis = (el) => !!el && getComputedStyle(el).display !== 'none';
      const q = document.getElementById('quest');
      const g = document.getElementById('quest-guide');
      const t = document.getElementById('quest-track');
      const spots = document.getElementById('quest-spots');
      const r = q ? q.getBoundingClientRect() : null;
      return JSON.stringify({
        visible: vis(q),
        guide: vis(g) ? g.firstElementChild.textContent : null,
        track: vis(t) ? t.firstElementChild.textContent : null,
        action: vis(spots) ? spots.textContent : null,
        rect: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null,
        replayRow: !!document.querySelector('#menu-body #quest-replay-row'),
        replayState: document.querySelector('#menu-body #quest-replay-row .v')?.textContent ?? null,
      });
    })()
  `)
  return JSON.parse(raw)
}

/** 页面视口与画布尺寸。断言「不遮挡」要用真实尺寸，不猜 */
async function viewport() {
  return JSON.parse(await evaluate(`
    (() => {
      const g = window.__game;
      return JSON.stringify({ w: g.scale.width, h: g.scale.height });
    })()
  `))
}

async function worldToCss(wx, wy) {
  const c = JSON.parse(await evaluate(`
    (() => {
      const g = window.__game;
      const cam = g.scene.getScene('game').cameras.main;
      const r = g.canvas.getBoundingClientRect();
      return JSON.stringify({
        sx: cam.scrollX, sy: cam.scrollY,
        left: r.left, top: r.top,
        kx: r.width / g.canvas.width, ky: r.height / g.canvas.height,
      });
    })()
  `))
  return {
    x: c.left + (wx - c.sx) * c.kx,
    // 世界坐标要先过一遍投影（见 client/render/project.ts），再减摄像机滚动
    y: c.top + (wy * Y_SCALE - c.sy) * c.ky,
  }
}

async function click(x, y, button = 'left') {
  const common = { x, y, button, clickCount: 1, buttons: button === 'right' ? 2 : 1 }
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...common })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...common })
}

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
  if (box === 'no-el' || box === 'hidden') {
    must(false, `点得到 ${sel}`, box === 'no-el' ? '页面上没有这个元素' : '元素没有尺寸')
    return false
  }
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

{
  const q = await quest()
  must(q.visible, '新角色一进场就看到那一块')
  must(q.guide?.startsWith('引导 1/5'), '第一条提示是「引导 1/5」', String(q.guide))
  must(q.guide?.includes(guideText('move', false)), '第一条说的是移动', String(q.guide))
  must(q.track === null, '还没接悬赏，追踪那一行不显示', String(q.track))
}

// ---------- 真实输入推进 ----------
step('右键点地移动 → 推到第二条')
{
  // 往**正北** 280 —— 生成器保证出生点四条正方向通道 300 px 内无障碍，
  // 走得够远，路径不会在断言之前就走完（剑侍 220 px/s）
  const c = await worldToCss(p.x, p.y - 280)
  await click(c.x, c.y, 'right')
  const q = await waitQuest((s) => s.guide?.startsWith('引导 2/5'))
  must(q.guide?.startsWith('引导 2/5'), '走起来之后推到「引导 2/5」', String(q.guide))
  must(q.guide?.includes(guideText('attack', false)), '第二条说的是普攻', String(q.guide))
}

step('右键点怪普攻 → 推到第三条')
{
  // 把一只竹叶青拉到脚边（服务端侧），再真右键点它 —— 满地图找怪在无头
  // 浏览器里要好几分钟，而要验的是「点了之后提示会不会走」
  const mob = [...h.room.mobs.values()][0]
  mob.dead = false
  mob.hp = mob.maxHp
  mob.x = p.x + 60
  mob.y = p.y + 10
  await sleep(300)
  const c = await worldToCss(mob.x, mob.y)
  await click(c.x, c.y, 'right')
  const q = await waitQuest((s) => s.guide?.startsWith('引导 3/5'))
  must(q.guide?.startsWith('引导 3/5'), '锁定普攻之后推到「引导 3/5」', String(q.guide))
  must(q.guide?.includes(guideText('bag', false)), '第三条说的是背包', String(q.guide))
}

step('按 F2 打开背包 → 推到第四条')
{
  await key('F2', 'F2')
  await sleep(500)
  const open = await evaluate(`
    (() => {
      const m = document.getElementById('menu');
      if (!m || m.hidden) return 'closed';
      return m.querySelector('[data-tab="bag"]').getAttribute('aria-selected');
    })()
  `)
  must(open === 'true', '背包页真的开着', String(open))
  const q = await waitQuest((s) => s.guide?.startsWith('引导 4/5'))
  must(q.guide?.startsWith('引导 4/5'), '开过背包之后推到「引导 4/5」', String(q.guide))
}

step('关掉菜单 → 追踪那一块仍然看得见')
{
  await key('Escape', 'Escape')
  await sleep(400)
  const closed = await evaluate(`document.getElementById('menu').hidden`)
  must(closed === true, '菜单关上了')
  const q = await quest()
  must(q.visible, '关掉菜单之后那一块还在')
  must(q.guide?.startsWith('引导 4/5'), '提示没被菜单带走', String(q.guide))
}

// ---------- 接下悬赏 ----------
step('接下一张悬赏 → 追踪条报名称与进度')
{
  // 按在服务端那一侧，快照带到客户端。客户端只从 SelfNet.bounty 派生，
  // 所以这和真走到木牌前点「接下」是同一条显示路径
  // **先收手。** 上一步那只怪还锁着，它要是在下面两条断言之间被打死，
  // 服务端会把进度顶成 3/5 —— 踩过一次，报出来像「进度算错了」
  for (const m of h.room.mobs.values()) {
    if (Math.hypot(m.x - p.x, m.y - p.y) < 400) { m.dead = true; m.hp = 0 }
  }
  p.targetId = null
  await sleep(300)
  p.bounty = { id: 'zhuyeqing', killed: 2 }
  const q = await waitQuest((s) => s.track?.includes('2 / 5'))
  must(q.track?.includes(BOUNTIES.zhuyeqing.title), '追踪条报出悬赏名', String(q.track))
  must(q.track?.includes('2 / 5'), '追踪条报出进度', String(q.track))
  must(q.action === '查看位置', '按钮是「查看位置」', String(q.action))
  must(q.guide?.startsWith('引导 5/5'), '接下之后推到「引导 5/5」', String(q.guide))
}

step('追踪条不遮挡技能栏与生命条')
{
  const v = await viewport()
  const q = await quest()
  const skillTop = v.h - SKILL_BAR_BOTTOM - SLOT_H
  must(q.rect.y >= CAST.y + CAST.h, '在蓄气条与生命条那一块之下',
    `追踪条 y=${q.rect.y}，蓄气条底 ${CAST.y + CAST.h}`)
  must(q.rect.y + q.rect.h <= skillTop, '整条在技能栏上沿之上',
    `追踪条底 ${q.rect.y + q.rect.h}，技能栏顶 ${skillTop}`)
}

step('点「查看位置」→ 开图并看到高亮与那句说明')
{
  await clickSelector('#quest-spots')
  await sleep(500)
  const state = JSON.parse(await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      const texts = s.children.list.filter(
        (o) => o.type === 'Text' && o.visible && typeof o.text === 'string',
      ).map((o) => o.text);
      return JSON.stringify({
        mapOpen: s.worldMap.isOpen,
        menuOpen: !document.getElementById('menu').hidden,
        texts,
      });
    })()
  `))
  must(state.mapOpen === true, '全屏地图开了')
  must(state.menuOpen === false, '菜单被收起来了 —— 两块全屏覆盖不叠在一起')
  must(state.texts.some((t) => t.includes('刷新点') && t.includes('不是它现在的位置')),
    '图上写明圈出的是刷新点、不是实时位置', JSON.stringify(state.texts.slice(-4)))
  must(state.texts.some((t) => t.includes('离你最近的那一处在中心村')),
    '图上给出了方向说明')
  // 高亮的圈是 Graphics 指令，读不到内容；改验「圈的数量 = 这种怪的刷新点数」
  // 这一条由 tests/targetSpots.test.ts 的纯规则单测覆盖，这里只验它真画了
  const drew = await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      const g = s.worldMap.g;
      return g.visible && g.commandBuffer.length > 0;
    })()
  `)
  must(drew === true, '地图那块 Graphics 真的发了绘制指令')
  await key('Escape', 'Escape')
  await sleep(300)
  must((await evaluate(`window.__game.scene.getScene('game').worldMap.isOpen`)) === false,
    'Esc 关掉地图')
}

step('够数之后按钮变成「回木牌交差」')
{
  p.bounty = { id: 'zhuyeqing', killed: BOUNTIES.zhuyeqing.need }
  const q = await waitQuest((s) => s.action === '回木牌交差')
  must(q.action === '回木牌交差', '按钮换了文案', String(q.action))
  must(q.track?.includes('5 / 5'), '进度报满', String(q.track))
}

step('收起 / 展开')
{
  const before = (await quest()).rect.h
  await clickSelector('#quest-fold')
  const folded = await quest()
  must(folded.rect.h < before, '收起之后矮了一截', `${before} → ${folded.rect.h}`)
  must(folded.visible, '收起之后仍然看得见（还能再展开）')
  await clickSelector('#quest-fold')
  must((await quest()).rect.h === before, '再点一次回到原来的高度')
}

// ---------- 跳过与重看 ----------
step('跳过引导')
{
  await clickSelector('#quest-skip')
  const q = await quest()
  must(q.guide === null, '引导那一行不见了', String(q.guide))
  must(q.track !== null, '悬赏追踪照旧 —— 跳过的是引导，不是任务', String(q.track))
  const raw = await evaluate(
    `localStorage.getItem(${JSON.stringify(guideKeyOf(token))})`,
  )
  must(typeof raw === 'string' && JSON.parse(raw).skipped === true,
    '跳过落进了按角色分的那份偏好', String(raw))
}

step('设置页重新查看')
{
  await clickSelector('#taskbar [data-open="sys"]')
  const menu = await evaluate(`
    (() => {
      const m = document.getElementById('menu');
      const lit = [...m.querySelectorAll('[data-tab]')]
        .filter((b) => b.getAttribute('aria-selected') === 'true')
        .map((b) => b.dataset.tab);
      return JSON.stringify({ hidden: m.hidden, lit });
    })()
  `)
  must(JSON.parse(menu).hidden === false && JSON.parse(menu).lit.join() === 'sys',
    '菜单停在设置页', menu)
  const q = await waitQuest((s) => s.replayRow)
  must(q.replayRow, '设置页里有「新手引导」那一行')
  must(q.replayState === '已跳过', '那一行报的是「已跳过」', String(q.replayState))
  // **再等一会儿看它还在不在。** 那一行是补挂进菜单 DOM 的，而 Menu.render()
  // 整块重写 innerHTML（10Hz）—— 补挂的时机排错的话它会时有时无，
  // 只看一眼的断言会漏掉。踩过：拍图时设置页上一行都没有
  await sleep(1200)
  must((await quest()).replayRow, '菜单重画之后那一行还在')
  await clickSelector('#quest-replay')
  await key('Escape', 'Escape')
  const after = await waitQuest((s) => s.guide?.startsWith('引导 1/5'))
  must(after.guide?.startsWith('引导 1/5'), '重看之后从第一条开始', String(after.guide))
}

// ---------- 老角色 ----------
step('老角色重连不被拉回第一条')
{
  const { grantExp } = await import('../server/combatResolve.ts')
  grantExp(h.room, p.id, 400)
  p.stats.bounties = 2
  await sleep(400)
  must(p.level > 1, `角色已经练到 ${p.level} 级`)
  // 把本机这份引导记录删掉 —— 等价于换台机器 / 清过缓存的老玩家
  await evaluate(`localStorage.removeItem(${JSON.stringify(guideKeyOf(token))})`)
  // 真断线重连：从页面里把 WebSocket 关掉，Connection 会按退避序列自己重连，
  // 服务端按同一个 token 恢复同一角色（等级与战绩都在存档里）
  await evaluate(`(() => { window.__game.scene.getScene('game').conn.ws.close(); return 1 })()`)
  let back = null
  for (let i = 0; i < 40; i++) {
    await sleep(500)
    back = [...h.room.players.values()][0]
    if (back && back.level > 1) break
  }
  must(back !== null && back.level > 1, '重连之后恢复成同一个老角色',
    `level=${back?.level}`)
  const q = await waitQuest((s) => s.track !== null && s.guide === null)
  must(q.guide === null, '老角色没有被拉回第一条提示', String(q.guide))
  must(q.track !== null && q.track.includes(BOUNTIES.zhuyeqing.title),
    '重连之后悬赏追踪照样对', String(q.track))
  const raw = await evaluate(`localStorage.getItem(${JSON.stringify(guideKeyOf(token))})`)
  must(typeof raw === 'string' && JSON.parse(raw).skipped === true,
    '老角色判定写进了偏好，下次进场不用再判', String(raw))
}

// ---------- 收尾 ----------
if (pageErrors.length > 0) {
  console.log('--- 页面里的异常 ---')
  for (const e of pageErrors.slice(0, 10)) console.log(e)
  failures.push(`页面里抛了 ${pageErrors.length} 个异常`)
}

const shot = await send('Page.captureScreenshot', { format: 'png' })
const b64 = shot.result?.data ?? shot.result?.result?.data
if (b64) {
  const { writeFileSync } = await import('node:fs')
  writeFileSync('/tmp/nbsg-guide-check.png', Buffer.from(b64, 'base64'))
  console.log('收尾截图 /tmp/nbsg-guide-check.png')
}

ws.close()
chrome.kill()
await h.close()
await sleep(400)
if (!argv.includes('--keep')) {
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
}

if (failures.length > 0) {
  console.log(`\n✗ ${failures.length} 条不成立：`)
  for (const f of failures) console.log(`  - ${f}`)
  process.exit(1)
}
console.log('\n✓ 全部通过')
process.exit(0)
