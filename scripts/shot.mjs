// 截图工具：起真实服务器 + 无头 Chromium，进游戏、按参数摆好场面、拍图。
// 美术类改动没有图就没法验收，所以这个脚本是 10 轮还原优化的基建，不属于产品代码。
//
// 用法：
//   npx tsx scripts/shot.mjs                                  # 默认：剑侍站在中心村
//   npx tsx scripts/shot.mjs --cls yinyangshi --skill          # 阴阳士放技能
//   npx tsx scripts/shot.mjs --at 780,1050 --out /tmp/m1.png   # 摆到 m1 刷怪点
//   npx tsx scripts/shot.mjs --mobs-near --skill --cls jianshi # 把怪拉到身边再放群攻
//
// 退出码：有未捕获异常时非 0，所以它同时是一个冒烟检查。
import { spawn, spawnSync } from 'node:child_process'
import { startServer } from '../server/index.ts'
import { maxHpFor } from '../shared/classes.ts'
import WebSocket from 'ws'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findChromium } from './lib/chromium.mjs'
import { parseCoord, parseCoordList, parseDrag } from './lib/coord.mjs'

// ---------- 参数 ----------
const argv = process.argv.slice(2)
function arg(name, fallback = null) {
  const i = argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = argv[i + 1]
  return v && !v.startsWith('--') ? v : true
}
const OPT = {
  cls: arg('cls', 'jianshi'),
  nickname: arg('nick', '赵子龙'),
  at: arg('at', null),            // "x,y" 世界坐标
  out: arg('out', '/tmp/nbsg-shot.png'),
  wait: Number(arg('wait', 3000)),
  skill: !!arg('skill', false),   // 放一次技能（默认第 1 格）
  // 放第几格（1 起）。**键位是数字键 1~7，不是 Q** —— 多招式那一轮把
  // `skill: 'KeyQ'` 换成了 KEY.slots = Digit1..Digit7，而这个脚本一直还在按 Q，
  // 于是 --skill 拍出来的每一张图其实一招都没放。踩过，别再写死 KeyQ。
  slot: Number(arg('slot', 1)),
  attack: !!arg('attack', false), // 锁定最近的怪普攻
  mobsNear: !!arg('mobs-near', false), // 把 3 只怪拉到玩家身边
  hud: arg('hud', 'on'),          // --hud off 隐藏 HUD，专心看场景
  aim: arg('aim', null),          // "x,y" 技能的方向/落点，默认玩家右前方
  lineup: !!arg('lineup', false), // 每个职业各来一个，站成一排（顺带验远端渲染路径）
  zoom: Number(arg('zoom', 1)),   // 摄像机缩放。看人物模型细节至少要 3
  face: arg('face', null),        // 朝向，度。0=右 90=下(面朝镜头) 180=左 270=上(背对)
  bots: Number(arg('bots', 0)),   // 额外拉 N 个机器人进来压帧率
  move: !!arg('move', false),     // 让机器人一直走动（跑动状态的重绘成本最高）
  notices: Number(arg('notices', 0)), // 连发 N 条系统提示，看它们会不会叠在一起
  loot: !!arg('loot', false),     // 在脚边杀一只怪、把整张掉落表全掉出来，看地上的名字
  // 出招后 N 毫秒把画面**冻住**再截图。命中火花只活 190ms、刃光 220ms，
  // 普通截图基本抓不到，只能靠推理"应该有"，这个 flag 就是为了不靠推理。
  freeze: arg('freeze', null),
  // **蓄气中**冻帧：按下技能键后一直轮询，`castRemain > 0` 的那一刻立刻冻。
  // 蓄气只有 0.6 秒，而「按键 → CDP 往返 → 左键确认」这一串本身就吃掉大半，
  // 用 --freeze 定死一个毫秒数基本抓不到读条中的那一帧（试过 0 / 120 / 300，
  // 三次都是招式已经放完了）。验蓄气表现要用这个。
  freezeCast: !!arg('freeze-cast', false),
  // 只截**进入游戏前**的那张入场页（昵称 / 选职业 / 操作说明），不进游戏。
  // 操作说明改过之后要能验它排版没炸、和 Keys.ts 对得上。
  joinScreen: !!arg('join-screen', false),
  // 打开 Tab 菜单的某一页再截图：char | bag | skill。
  // 菜单是 DOM 覆盖层，而 Page.captureScreenshot 拍的是整页，所以拍得到。
  menu: arg('menu', null),
  // 打开全屏世界地图（按真实的 M 键，走 Keys 那条线）。
  // 可配 --visited a,b,c 指定哪几座驿站算踏勘过 —— 默认只有中心村那座，
  // 那样八座全是灰的，验不到「去过 / 没去过」两种画法
  worldmap: !!arg('worldmap', false),
  visited: arg('visited', null),
  // 手机视口，形如 390x844。走 CDP 的 Emulation.setDeviceMetricsOverride，
  // 同时打开触摸事件仿真——不打开的话页面里 pointer 事件的 wasTouch 恒为 false，
  // 而整套触屏控件正是靠它判定的
  viewport: arg('viewport', null),
  // 在屏幕坐标 (x,y) 上点一下**真的触摸事件**（Input.dispatchTouchEvent），
  // 形如 --tap 320,700。可给多组，用分号隔开
  tap: arg('tap', null),
  // 按 CSS 选择器**真触摸**点一个 DOM 元素的正中，形如 --tap-sel '#quest-spots'。
  // 和 --tap 的区别是不用先算坐标 —— 悬赏追踪条是排出来的（位置随视口、
  // 安全区、触屏控件一起变），写死坐标的话换个视口就点空了
  tapSel: arg('tap-sel', null),
  // 往角色手上按一张悬赏，形如 --bounty zhuyeqing --bounty-killed 3。
  // 追踪条与地图高亮都从 SelfNet.bounty 派生，不接一张就一个字都截不到；
  // 而真去打五只怪在无头浏览器里要好几分钟
  bounty: arg('bounty', null),
  bountyKilled: Number(arg('bounty-killed', 0)),
  // 在 (x0,y0)→(x1,y1) 之间按住拖一下，模拟推摇杆。形如 --drag 70,700,140,700
  drag: arg('drag', null),
  // 在屏幕坐标上点一下**真实鼠标事件**（Input.dispatchMouseEvent），
  // 形如 --click 320,140。和 --tap 的区别是它算「用户手势」，
  // 而 requestFullscreen 这类 API 只认手势——用 Runtime.evaluate 调会被拒
  click: arg('click', null),
  // 追加到页面 URL 上的 query，形如 --params 'insets=47,0,34,0'。
  // 无头浏览器没有刘海，`env(safe-area-inset-*)` 全是 0，
  // 不造一条人造安全区就验不了「控件有没有避让」
  params: arg('params', null),
  // 把世界时钟拨到一天里的某个位置（0..1）。天色是从 room.tick 现算的
  // （见 client/render/sky.ts），所以拨 tick 就等于拨天色。
  // 不给的话开服即正午，永远截不到夜景
  daytime: arg('daytime', null),
  // 把世界时钟拨到某种天气**最浓**的那一刻：rain | fog | dust | clear。
  // 天气和天色一样是从 room.tick 现算的，所以拨 tick 就等于点天气。
  // 与 --daytime 一起给时，天气优先（两者写的是同一个 tick）
  weather: arg('weather', null),
  // 菜单从哪条路打开：key = 按 Tab（默认），click = 点右下角任务栏。
  // 两条路都要能验——任务栏是玩家唯一看得见的入口。
  via: arg('via', 'key'),
  // 灌一笔经验触发一次真正的升级事件（走 grantExp，和打怪同一条路），
  // 用来验升级表现。配 --freeze 用。
  levelup: !!arg('levelup', false),
  // 右键点一处**空地**（世界坐标 "x,y"），产出移动落点标记。
  // 落点标记这类「有寿命的贴地 UI」不点是截不到的，而 --attack 会把怪打死、
  // 选中环随之消失，所以另开一个开关。配 --freeze 用。
  moveto: arg('moveto', null),
  // 七种弹丸各摆一发在脚边，横着排开。**弹丸在真实战斗里几乎截不到**：
  // 飞 264 px 只要半秒多，而怪拉到身边之后飞行只剩几十毫秒。
  // 这个开关直接往 room.projectiles 里塞，速度给 0（原地停住），配 --freeze 用
  projs: !!arg('projs', false),
  // 把一只守关精英拉到身边、并把它的重击起手**按住**，用来验起手预警圈。
  // 给 0 就只拉过来不按（那样能拍到落地的冲击波）。
  // 起手只有 1.1 秒，而按键 + CDP 往返抓不到 —— 和 --freeze-cast 同一个道理
  eliteWindup: arg('elite-windup', null),
  // 在页面里求一个表达式并打印结果。美术类改动经常要先确认「这条路真的走到了」
  // ——比如后处理装上了没、渲染器是 WebGL 还是 Canvas。截图看不出这些，
  // 靠猜就会把「没生效」误判成「效果太淡」，然后一路调大参数。
  // 表达式里可以用 game（Phaser.Game）与 scene（game 场景）。
  probe: arg('probe', null),
}
// 数值参数写错会变成 NaN 并直接进入快照/截图（悬赏进度、坐标、朝向、世界时钟），
// 脚本还照样 exit 0。在起浏览器之前先说人话退出。
if (!Number.isInteger(OPT.bountyKilled) || OPT.bountyKilled < 0) {
  console.error('参数错误：--bounty-killed 必须是非负整数')
  process.exit(1)
}
// 坐标类参数全部走同一个纯解析器，写错就在起浏览器前带 flag 说人话退出。
const checkArg = (fn) => {
  try { fn() } catch (e) { console.error(e.message); process.exit(1) }
}
if (OPT.at !== null) checkArg(() => parseCoord(OPT.at, 'at', '2400,2400（世界坐标 x,y）'))
if (OPT.aim !== null) checkArg(() => parseCoord(OPT.aim, 'aim', '2400,2400'))
if (OPT.moveto !== null) checkArg(() => parseCoord(OPT.moveto, 'moveto', '2400,2400'))
if (OPT.drag !== null) checkArg(() => parseDrag(OPT.drag))
if (OPT.tap !== null) checkArg(() => parseCoordList(OPT.tap, 'tap'))
if (OPT.click !== null) checkArg(() => parseCoordList(OPT.click, 'click'))
if (OPT.daytime !== null) {
  const t = Number(OPT.daytime)
  if (!Number.isFinite(t) || t < 0 || t > 1) {
    console.error('参数错误：--daytime 必须是 0..1 的数')
    process.exit(1)
  }
}


const CHROME = findChromium()
const PORT = 9334
/**
 * 先清掉上次异常退出残留的 Chromium。
 * 脚本正常结束会 chrome.kill()，但被 timeout / Ctrl-C 打断时不会——残留的
 * 进程会一直占着 CPU，攒到二十几个之后新起的那个渲染不动，
 * 表现为 `Page.captureScreenshot` 无声卡住、摄像机 scroll 停在 [0,0]。
 * 这一条是实际踩过的，别删。
 */
spawnSync('pkill', ['-9', '-f', 'nbsg-shot-'])

const profile = mkdtempSync(join(tmpdir(), 'nbsg-shot-'))

// 先构建。服务器托管的是 dist/，改了 client/ 源码不 build 的话拍到的是上一版画面——
// 这个坑踩过两次（一次是页面标题，一次是地面环），所以直接堵在工具里。
if (arg('build', 'on') !== 'off') {
  const t0 = Date.now()
  const r = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
  console.log(`已重新构建（${Date.now() - t0}ms）`)
}

const h = await startServer(0, ':memory:')

/**
 * 额外拉几个真 WS 客户端进来当模特。用真连接而不是直接往 room 里塞 PlayerState——
 * 只有走完整的 join 流程，本地客户端才会在快照里看到它们，
 * 才真的走到 renderRemotes 那条路径（那是和「画自己」不同的一条代码路径）。
 */
const bots = []
async function addBot(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  await new Promise((res, rej) => { ws.once('open', res); ws.once('error', rej) })
  ws.send(JSON.stringify({ t: 'join', nickname, cls }))
  await new Promise((r) => setTimeout(r, 250))
  bots.push(ws)
}

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run', '--hide-scrollbars',
  // **必须让 WebGL 能用。** 原来这里是 --disable-gpu，Phaser 于是退回 Canvas
  // 渲染器，`camera.postFX` 全部变成空操作——摄像机后处理、混合模式、着色器
  // 这一类东西在截图里一点都看不出来，而真实玩家跑的是 WebGL。
  // 拿 SwiftShader 软件光栅化顶上：慢，但渲染路径和真机一致。
  // enable-unsafe-swiftshader 是新版 Chrome 的开关，不给它 WebGL 仍然拿不到上下文。
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,720',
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
const errors = []
ws.on('message', (raw) => {
  const m = JSON.parse(raw.toString())
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails
    errors.push(`${d.text} ${d.exception?.description ?? ''}`.trim())
  }
  // 页面里 console.error / console.warn 也收。Phaser 会把渲染里的一些错误
  // 降级成 console 输出而不是抛出去，只听 exceptionThrown 会一无所获。
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) {
    errors.push(`console.${m.params.type}: ` + m.params.args
      .map((a) => a.description ?? String(a.value)).join(' '))
  }
})
function send(method, params = {}) {
  const id = ++msgId
  return new Promise((res) => { pending.set(id, res); ws.send(JSON.stringify({ id, method, params })) })
}
async function evaluate(expr) {
  // userGesture: true —— 让探针也能触发「必须在用户手势里发起」的 API
  // （requestFullscreen、AudioContext.resume 这类）。不给的话浏览器会直接拒掉，
  // 而拒的理由不会出现在返回值里，只会表现成「点了没反应」
  const r = await send('Runtime.evaluate', {
    expression: expr, returnByValue: true, awaitPromise: true, userGesture: true,
  })
  if (r.result?.exceptionDetails) {
    throw new Error(`求值异常：${r.result.exceptionDetails.text}`)
  }
  return r.result?.result?.value
}

await send('Runtime.enable')
await send('Page.enable')

if (OPT.viewport) {
  const [vw, vh] = String(OPT.viewport).split('x').map(Number)
  if (!vw || !vh) throw new Error('--viewport 形如 390x844')
  await send('Emulation.setDeviceMetricsOverride', {
    width: vw, height: vh, deviceScaleFactor: 2, mobile: true,
    screenOrientation: { angle: vw > vh ? 90 : 0, type: vw > vh ? 'landscapePrimary' : 'portraitPrimary' },
  })
  // 这一条不能省：只改尺寸的话事件仍然是鼠标事件，wasTouch 恒为 false，
  // 触屏控件一个都不会出现
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  console.log(`视口 ${vw}×${vh}（触摸仿真已开）`)
}

const pageUrl = `http://127.0.0.1:${h.port}/${OPT.params ? `?${OPT.params}` : ''}`
if (OPT.params) console.log(`页面参数 ?${OPT.params}`)
await send('Page.navigate', { url: pageUrl })
await new Promise((r) => setTimeout(r, 2000))

// 入场页：截完就退，后面进游戏的那一串全跳过
if (OPT.joinScreen) {
  const shot0 = await send('Page.captureScreenshot', { format: 'png' })
  const b0 = shot0.result?.data ?? shot0.result?.result?.data
  if (!b0) throw new Error('入场页截图失败')
  writeFileSync(OPT.out, Buffer.from(b0, 'base64'))
  console.log('入场页截图已存', OPT.out)
  ws.close()
  chrome.kill()
  for (const b of bots) b.close()
  await h.close()
  await new Promise((r) => setTimeout(r, 400))
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
  process.exit(0)
}

// 选职业 + 进游戏
await evaluate(`
  (() => {
    document.getElementById('nickname').value = ${JSON.stringify(OPT.nickname)};
    const sel = document.querySelector('[name="cls"][value="${OPT.cls}"]') || document.getElementById('cls');
    if (sel) { if (sel.type === 'radio') sel.checked = true; else sel.value = '${OPT.cls}'; }
    const f = document.getElementById('join');
    f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', {cancelable:true}));
    return 1;
  })()
`)
// 轮询等玩家进房，而不是死等一个固定的毫秒数。原来是 `sleep(1800)` 然后
// 直接断言房间里有人——机器一忙（比如同时在跑构建或测试），Phaser 启动加
// WS 握手轻易超过 1800ms，脚本就报「玩家没进房间」，看着像功能坏了。
const p = await (async () => {
  // 60 秒。SwiftShader 是软件光栅化，冷启动一个 WebGL 上下文在忙的机器上
  // 要十几秒，原来的 15 秒上限会把一次正常的启动报成「功能坏了」
  for (let i = 0; i < 240; i++) {
    const first = [...h.room.players.values()][0]
    if (first) return first
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('玩家没进房间（等了 60 秒）')
})()
// 进房只说明握手成功，再给一小段让首个快照与本地状态建立起来
await new Promise((r) => setTimeout(r, 600))
console.log(`职业 ${p.cls}  出生 (${p.x}, ${p.y})`)

// 世界时钟。**必须在进游戏之后拨**：客户端的天色跟着快照里的 tick 走，
// 拨完要等下一个快照到达才生效
if (OPT.daytime !== null) {
  const t = Number(OPT.daytime)
  const { DAY_LENGTH_S, TICK_RATE } = await import('../shared/constants.ts')
  h.room.tick = Math.round(t * TICK_RATE * DAY_LENGTH_S)
  await new Promise((r) => setTimeout(r, 400))
  console.log(`世界时钟拨到 ${t}（tick ${h.room.tick}）`)
}

// 天气：找到该种天气强度最高的那个 tick 再拨过去。
// 一场 150 秒，梯形包络的中段才是满强度，随便拨一个 tick 大概率赶上晴天
if (OPT.weather !== null) {
  const { TICK_RATE } = await import('../shared/constants.ts')
  const { WEATHER_SPELL_S, weatherAt } = await import('../shared/weather.ts')
  const span = Math.round(TICK_RATE * WEATHER_SPELL_S * 12)
  let best = 0
  let bestS = -1
  for (let t = 0; t < span; t += 5) {
    const w = weatherAt(t)
    if (w.id !== OPT.weather) continue
    const s = OPT.weather === 'clear' ? 1 : w.strength
    if (s > bestS) { bestS = s; best = t }
  }
  if (bestS < 0) {
    console.log(`⚠ 没有名为 ${OPT.weather} 的天气`)
  } else {
    h.room.tick = best
    await new Promise((r) => setTimeout(r, 400))
    console.log(`天气拨到 ${OPT.weather}（tick ${best}，强度 ${bestS.toFixed(2)}）`)
  }
}

// 摆位
if (OPT.at) {
  const [x, y] = String(OPT.at).split(',').map(Number)
  p.x = x; p.y = y
  console.log(`摆到 (${x}, ${y})`)
}

// 直接摆朝向。看人形的正面 / 背面 / 侧面必须能指定角度，
// 靠右键点地凑角度既慢又不准
if (OPT.face !== null) {
  const deg = Number(OPT.face)
  p.facing = (deg * Math.PI) / 180
  console.log(`朝向 ${deg}°（${deg === 90 ? '面朝镜头' : deg === 270 ? '背对镜头' : '侧向'}）`)
}

// 压帧率用：拉一堆机器人进来。职业轮着来，位置在玩家周围随机撒开
if (OPT.bots > 0) {
  const { CLASS_IDS, CLASSES } = await import('../shared/classes.ts')
  for (let i = 0; i < OPT.bots; i++) {
    await addBot(`机${i}`, CLASS_IDS[i % CLASS_IDS.length])
  }
  const all = [...h.room.players.values()].filter((q) => q !== p)
  all.forEach((q, i) => {
    const a = (i / all.length) * Math.PI * 2
    const r = 90 + (i % 4) * 55
    q.x = p.x + Math.cos(a) * r
    q.y = p.y + Math.sin(a) * r
    q.facing = a + Math.PI
  })
  console.log(`拉了 ${all.length} 个机器人`)
  if (OPT.move) {
    // 让每个机器人绕一个远处的点走，anim 就一直是 run —— 跑动时腿、手臂、
    // 披风都在动，是重绘成本最高的状态，压帧率要压这个
    const { pathTo } = await import('../shared/map.ts')
    all.forEach((q, i) => {
      const a = (i / all.length) * Math.PI * 2
      const tx = h.room.map.spawnX + Math.cos(a) * 380
      const ty = h.room.map.spawnY + Math.sin(a) * 380
      q.moveTarget = { x: tx, y: ty }
      q.path = pathTo(h.room.map, q.x, q.y, tx, ty)
    })
    console.log('机器人已开始走动')
  }
}

// 每个职业各来一个，站成一排
if (OPT.lineup) {
  const { CLASS_IDS, CLASSES } = await import('../shared/classes.ts')
  const others = CLASS_IDS.filter((c) => c !== p.cls)
  for (const c of others) await addBot(CLASSES[c].name, c)
  // 连同本地玩家一起横向排开，全体朝正右，方便一眼比武器
  const all = [...h.room.players.values()]
  // 基准坐标必须先存下来：p 自己也在 all 里，循环第一步就把 p.x 改了，
  // 后面每个人的位置都会跟着漂，还会有人正好叠到本地玩家身上
  const baseX = p.x
  const baseY = p.y
  all.forEach((pl, i) => {
    pl.x = baseX - 260 + i * 130
    pl.y = baseY
    pl.facing = 0
  })
  // 服务端每 tick 会按路径重算 facing，但没人在动，所以摆完就稳住了
  await new Promise((r) => setTimeout(r, 400))
  console.log(`站了一排：${all.map((pl) => CLASSES[pl.cls].name).join(' ')}`)
}

// 把怪拉过来
if (OPT.mobsNear) {
  const ids = ['m1', 'm4', 'm7'] // 竹叶青 / 小猕猴 / 红貂 各一只
  ids.forEach((id, i) => {
    const m = h.room.mobs.get(id)
    if (!m) return
    const a = (Math.PI * 2 * i) / ids.length
    m.x = p.x + Math.cos(a) * 70
    m.y = p.y + Math.sin(a) * 70
    m.dead = false
    m.hp = m.maxHp
  })
  console.log(`把 ${ids.join('/')} 拉到身边`)
}

// 连发提示。走服务端的 notice 事件，和「背包已满」那条是同一条路径
if (OPT.notices > 0) {
  const texts = [
    '升级！Lv.7', '习得招式：龙胆突', '背包已满', '没有金创药',
    '这里打不到', '五铢不足', '还没学会招式',
  ]
  for (let i = 0; i < OPT.notices; i++) {
    h.room.events.push({ type: 'notice', playerId: p.id, text: texts[i % texts.length] })
    await new Promise((r) => setTimeout(r, 150))
  }
  console.log(`发了 ${OPT.notices} 条提示`)
  // 提示有寿命，不冻帧的话截图时早过期了
  if (OPT.freeze !== null && !OPT.skill && !OPT.attack) await freeze()
}

// 弹丸陈列：七种各一发，横着排开，速度 0 停在原地。
// 拖尾要靠位移才画得出来，所以这一排只验**弹丸本体**的画法
if (OPT.projs) {
  const { PROJ_KINDS } = await import('../shared/proj.ts')
  PROJ_KINDS.forEach((kind, i) => {
    const id = h.room.nextProjId()
    h.room.projectiles.set(id, {
      id, kind, ownerId: p.id, targetId: null,
      x: p.x - (PROJ_KINDS.length - 1) * 30 + i * 60, y: p.y - 40,
      vx: 60, vy: 0, radius: 10, damage: 0, applies: [],
      traveled: 0, maxRange: 99999,
    })
  })
  console.log(`摆了 ${PROJ_KINDS.length} 发弹丸：${PROJ_KINDS.join(' ')}`)
}

// 守关精英：拉到身边，并按住它的重击起手。
// 按在**服务端**那一侧（这个脚本的服务器是同进程起的），和解会把 windup
// 一路带到客户端 —— 客户端对怪只做插值，不会把它算回去
if (OPT.eliteWindup !== null) {
  const { SLAM_WINDUP_S } = await import('../shared/mobs.ts')
  const m = [...h.room.mobs.values()].find((x) => x.elite)
  if (!m) {
    console.log('⚠ 房间里没有守关精英')
  } else {
    m.dead = false
    m.hp = m.maxHp
    m.x = p.x + 120
    m.y = p.y + 20
    const left = OPT.eliteWindup === true ? SLAM_WINDUP_S * 0.55 : Number(OPT.eliteWindup)
    if (left > 0 && left <= 0.1) {
      // 很小的值 = 「让它马上砸下来」。**只设一次**，不按住 ——
      // 按住的话每 20ms 会重新触发一次，画面上会叠十几个冲击波
      m.windup = left
      m.anim = 'cast'
      console.log(`精英 ${m.id} 拉到身边，${left}s 后砸下来`)
    } else if (left > 0) {
      const timer = setInterval(() => {
        m.windup = left
        m.anim = 'cast'
        m.x = p.x + 120
        m.y = p.y + 20
      }, 20)
      process.on('exit', () => clearInterval(timer))
      console.log(`精英 ${m.id} 拉到身边，起手按在 ${left.toFixed(2)}s`)
    } else {
      console.log(`精英 ${m.id} 拉到身边（不按起手）`)
    }
  }
}

// 掉落物：把整张掉落表掉在脚边。rand 恒 0 让每一项 chance 都过，
// 一只竹叶青就是 6 件东西，全在同一个坐标上——这就是名字重叠的现场
if (OPT.loot) {
  const { killMob } = await import('../server/combatResolve.ts')
  const m = [...h.room.mobs.values()][0]
  m.x = p.x + 30
  m.y = p.y + 10
  m.dead = false
  killMob(h.room, m, p.id, () => 0)
  // 归属抹掉，否则自动拾取会在下一 tick 就把这堆东西收进包里，
  // 截图截到的是干净的地面。截图要的就是「地上有一堆」这个画面
  for (const d of h.room.drops.values()) d.ownerId = null
  console.log(`在 (${m.x}, ${m.y}) 掉了 ${h.room.drops.size} 件东西`)
}

// 背包页空着看不出排版，塞几件东西进去。故意包含一本**非本职业**的秘籍，
// 那一格该是灰的（不可点），这是「点消耗品才发 useItem」那条规则的验收点。
if (OPT.menu === 'bag') {
  const { addItem } = await import('../server/inventory.ts')
  addItem(p, 'wuzhu', 328)
  for (const id of ['jinchuangyao', 'xiaoducang', 'qingshedan', 'huichengfu']) {
    addItem(p, id, id === 'jinchuangyao' ? 5 : 2)
  }
  addItem(p, 'mj_kuangyanyong', 1)
  console.log(`背包塞了 ${p.inventory.length} 格，五铢 ${p.wuzhu}`)
}

if (OPT.hud === 'off') {
  // **只藏 HUD，不藏大气层。** 判据原来是「scrollFactor 为 0」，那把天色色罩
  // 与天气（雨丝 / 雾团 / 沙粒）一起藏掉了 —— 它们同样跟着摄像机走，
  // 但它们不是 HUD，是镜头与世界之间的那层空气。
  // 拍夜景与拍雨天时这条会让人以为「效果没生效」，然后一路调大参数。
  // 改判 DEPTH_UI（client/ui/hudLayout.ts = 900000）：大气层在它之下
  await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      for (const o of s.children.list) {
        if (o.scrollFactorX === 0 && o.depth >= 900000) o.setVisible(false);
      }
      return 1;
    })()
  `)
}

/**
 * 冻帧：等 --freeze 毫秒，然后暂停补间与场景时钟。
 * - tweens.pauseAll() 把所有特效停在当前的位置 / 透明度 / 缩放上
 * - time.paused 让 scene.time.now 停住，角色的挥击相位也就跟着停
 *   （挥击进度是 (now - swingStart) / SWING_MS 算的，见 ActorAnim）
 * 渲染循环照常跑，所以下一帧画出来的就是冻住的那一刻。
 *
 * 出招特效之外，**有寿命的 UI 也要靠它**：系统提示只活 2.6s，
 * 而截图前有一段 2s 的帧率测量窗口，不冻帧就只剩最后一条。
 */
/** 立刻冻住，不等。--freeze-cast 用 */
async function freezeNow() {
  await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      s.tweens.pauseAll();
      s.time.paused = true;
      return true;
    })()
  `)
}

/**
 * 把玩家按在「正在蓄气」的状态上，用来验蓄气表现。
 *
 * **不能靠真按键 + 定时冻帧。** 蓄气只有 0.6 秒，而「dispatchKeyEvent →
 * CDP 往返 → 左键确认落点 → 再一次往返」这一串在 SwiftShader 下本身就超过
 * 一次读条 —— 试过 --freeze 0 / 120 / 300、node 侧轮询、页面里布 rAF 哨兵，
 * 抓到的都是「招式已经放完」。
 *
 * 也**不能只在页面里按住 castRemain**：客户端每 20Hz 会拿服务端那份和解回来
 * （Reconciler 的 `base.castRemain = self.castRemain`），按不住。
 *
 * 所以按在**服务端**那一侧：这个脚本的服务器是同进程起的，直接改 PlayerState
 * 即可，和解会把它一路带到客户端。按键仍然要真按 —— castSlot 是纯客户端的
 * 私有字段，只有真走一遍按键那条路它才会是对的。
 */
function pinCasting(p, slot, remain) {
  p.castSlot = slot
  const timer = setInterval(() => {
    p.castRemain = remain
    p.castSlot = slot
  }, 20)
  return () => clearInterval(timer)
}

async function freeze() {
  const ms = Number(OPT.freeze)
  await new Promise((r) => setTimeout(r, ms))
  await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      s.tweens.pauseAll();
      s.time.paused = true;
      return true;
    })()
  `)
  console.log(`已冻帧于 ${ms}ms 后`)
}

/** 世界坐标 → 画布内的 CSS 像素坐标。要经投影再减摄像机滚动，最后按画布缩放 */
async function worldToCss(wx, wy) {
  const raw = await evaluate(`
    (() => {
      const g = window.__game;
      const s = g.scene.getScene('game');
      const cam = s.cameras.main;
      const r = g.canvas.getBoundingClientRect();
      return JSON.stringify({
        sx: cam.scrollX, sy: cam.scrollY,
        left: r.left, top: r.top, kx: r.width / g.canvas.width, ky: r.height / g.canvas.height,
      });
    })()
  `)
  const c = JSON.parse(raw)
  return {
    x: c.left + (wx - c.sx) * c.kx,
    y: c.top + (wy * 0.6 - c.sy) * c.ky,
  }
}

async function key(code, keyName, type) {
  await send('Input.dispatchKeyEvent', {
    type, code, key: keyName, windowsVirtualKeyCode: keyName.toUpperCase().charCodeAt(0),
  })
}

/** 按一下技能栏第 n 格（1 起）。code 是 DigitN，和 client/input/Keys.ts 的 KEY.slots 对齐 */
async function pressSlot(n) {
  const code = `Digit${n}`
  await key(code, String(n), 'keyDown')
  await key(code, String(n), 'keyUp')
}

async function click(cssX, cssY, button) {
  const common = { x: cssX, y: cssY, button, clickCount: 1, buttons: button === 'right' ? 2 : 1 }
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...common })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...common })
}

// 出招。**走真实客户端输入路径**（按键 + 鼠标），不是往服务端队列里塞命令——
// 塞队列的话客户端不知道这招是自己放的，而 showEvent 会跳过自己的 cast 事件
// （避免与本地预测重复播），结果自己的特效永远画不出来。
if (OPT.skill || OPT.attack) {
  // 招式改成按等级解锁：把等级拉满就全会了
  p.level = 25
  p.maxHp = maxHpFor(p.cls, p.level)
  p.hp = p.maxHp
  p.skillCds.fill(0)
  p.attackCd = 0
  // 客户端的等级是从快照里来的，20Hz。
  // 服务端刚置上就按键会撞到「还没学会招式」那道守卫，等一个快照周期。
  await new Promise((r) => setTimeout(r, 300))
  const aim = OPT.aim ? String(OPT.aim).split(',').map(Number) : [p.x + 170, p.y + 20]

  if (OPT.attack) {
    const target = [...h.room.mobs.values()].find((m) => !m.dead)
    const c = await worldToCss(target.x, target.y)
    await click(c.x, c.y, 'right')
    console.log(`右键点怪 ${target.id}`)
  } else {
    let unpin = null
    if (OPT.freezeCast) {
      const { castTimeOf } = await import('../shared/classes.ts')
      const total = castTimeOf(p.cls, OPT.slot - 1)
      if (total <= 0) console.log(`⚠ ${p.cls} 第 ${OPT.slot} 格不蓄气，--freeze-cast 没意义`)
      // 停在读了四成的位置：弧画得出来、点已经收进来一截，两样都看得见
      unpin = pinCasting(p, OPT.slot - 1, total * 0.6)
    }
    await pressSlot(OPT.slot)
    await new Promise((r) => setTimeout(r, 120))
    // 需要瞄的技能（ground_aoe / line_aoe）进了指示器，左键确认方向/落点；
    // 不需要瞄的按下数字键就已经放出去了，这一下点击无害
    const c = await worldToCss(aim[0], aim[1])
    await click(c.x, c.y, 'left')
    console.log(`按数字键 ${OPT.slot} 并左键确认于世界 (${aim[0]}, ${aim[1]})`)
    if (unpin) {
      // 截完再松：松早了客户端下一帧就把预警圈擦掉了
      process.on('exit', unpin)
      // castSlot 是**纯客户端**的私有字段（不进协议），本地那次预测读完之后
      // 它已经归 -1 了。补回去，否则读条弧算不出总时长、按「未知」退化掉
      await evaluate(
        `(() => { window.__game.scene.getScene('game').recon.local.castSlot = ${OPT.slot - 1}; return true })()`,
      )
      console.log('蓄气已按在服务端那一侧（四成），画面停在读条中')
    }
  }

  if (OPT.freeze !== null) await freeze()
}

await new Promise((r) => setTimeout(r, OPT.freeze !== null || OPT.freezeCast ? 200 : OPT.wait))

// 升级：走 grantExp，和打怪升级同一条路（会推出 levelup 事件）
if (OPT.levelup) {
  const { grantExp } = await import('../server/combatResolve.ts')
  grantExp(h.room, p.id, 200)
  console.log(`灌了 200 经验，等级 ${p.level}`)
  if (OPT.freeze !== null) await freeze()
}

// 右键点地：走真实输入路径（和玩家点地移动同一条线）
if (OPT.moveto) {
  const [mx, my] = String(OPT.moveto).split(',').map(Number)
  const c = await worldToCss(mx, my)
  await click(c.x, c.y, 'right')
  console.log(`右键点地于世界 (${mx}, ${my})`)
  if (OPT.freeze !== null) await freeze()
}

// 悬赏：按在**服务端**那一侧（这个脚本的服务器是同进程起的），快照会把它带到
// 客户端。客户端只从 SelfNet.bounty 派生追踪条，不存第二份进度，所以这样按
// 出来的画面和真打五只怪一模一样
if (OPT.bounty) {
  const { isBountyId, bountyOf } = await import('../shared/bounty.ts')
  if (!isBountyId(OPT.bounty)) throw new Error(`没有名为 ${OPT.bounty} 的悬赏`)
  const def = bountyOf(OPT.bounty)
  p.bounty = { id: OPT.bounty, killed: Math.min(OPT.bountyKilled, def.need) }
  // 门槛等级不够的悬赏正常接不下来，等级一起顶上去，免得截出一个不可能的状态
  if (p.level < def.level) {
    p.level = def.level
    p.maxHp = maxHpFor(p.cls, p.level)
    p.hp = p.maxHp
  }
  await new Promise((r) => setTimeout(r, 400))
  console.log(`手上按了悬赏 ${def.title}（${p.bounty.killed}/${def.need}）`)
}

// 全屏地图：按真实的 M 键。踏勘状态按在服务端那一侧（和解会带到客户端）
if (OPT.worldmap) {
  if (OPT.visited) {
    const { isWaystationId } = await import('../shared/waystation.ts')
    const ids = String(OPT.visited).split(',').filter(isWaystationId)
    p.visited = ['cun', ...ids.filter((i) => i !== 'cun')]
    console.log(`踏勘过：${p.visited.join(' ')}`)
    await new Promise((r) => setTimeout(r, 300))
  }
  await key('KeyM', 'm', 'keyDown')
  await key('KeyM', 'm', 'keyUp')
  await new Promise((r) => setTimeout(r, 400))
  console.log('按 M 打开全屏地图')
}

// 菜单：走**真实输入路径**。
// --via key   派一个 Tab 的 keydown 给 window，和玩家按键走同一条线
//             （Keys 的 window 监听 → GameScene.update 的 consumePress），
//             再点目标标签。不去碰 GameScene 的私有字段，那样验不到键位接错。
// --via click 点右下角任务栏上那一颗——那是玩家唯一看得见的入口，
//             它要是接错了，按键路径全对也没人找得到菜单。
if (OPT.menu !== null) {
  if (OPT.via === 'click') {
    const hit = await evaluate(`
      (() => {
        const b = document.querySelector('#taskbar [data-open="${OPT.menu}"]');
        if (!b) return '任务栏上没有这一颗: ${OPT.menu}';
        if (document.getElementById('taskbar').hidden) return '任务栏是隐藏的';
        b.click();
        return 'ok';
      })()
    `)
    if (hit !== 'ok') throw new Error(`任务栏点击失败：${hit}`)
  } else {
    await evaluate(`
      (() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab' }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Tab' }));
        return true;
      })()
    `)
    // 按键要等一帧才被 update 消费掉，之后菜单才在 DOM 里
    await new Promise((r) => setTimeout(r, 200))
    const jumped = await evaluate(`
      (() => {
        const m = document.getElementById('menu');
        if (!m || m.hidden) return 'menu 没打开';
        const b = m.querySelector('[data-tab="${OPT.menu}"]');
        if (!b) return '没有这一页: ${OPT.menu}';
        b.click();
        return 'ok';
      })()
    `)
    if (jumped !== 'ok') throw new Error(`菜单打开失败：${jumped}`)
  }
  await new Promise((r) => setTimeout(r, 200))
  // 任务栏上亮着的那一颗必须和菜单当前页一致，否则高亮就是假的
  const state = await evaluate(`
    (() => {
      const lit = [...document.querySelectorAll('#taskbar [data-open]')]
        .filter((b) => b.getAttribute('aria-selected') === 'true')
        .map((b) => b.dataset.open);
      return JSON.stringify({
        lit,
        body: document.querySelector('#menu-body').textContent.slice(0, 50),
      });
    })()
  `)
  const s = JSON.parse(state)
  if (s.lit.join() !== OPT.menu) {
    throw new Error(`任务栏高亮对不上：亮着 [${s.lit.join()}]，菜单停在 ${OPT.menu}`)
  }
  console.log(`菜单 ${OPT.menu}（via ${OPT.via}，任务栏高亮 ✓）: ${s.body}`)
}

// 缩放：直接推摄像机，不动游戏代码。看人物模型必须放大，1× 下一个角色
// 才 58px 高，改了什么都看不出来
if (OPT.zoom !== 1) {
  await evaluate(`
    (() => {
      const s = window.__game.scene.getScene('game');
      s.cameras.main.setZoom(${OPT.zoom});
      return true;
    })()
  `)
  await new Promise((r) => setTimeout(r, 400))
  console.log(`摄像机缩放 ${OPT.zoom}×`)
}

// 真触摸事件。Input.dispatchTouchEvent 走的是和真机一样的那条路径，
// 而合成鼠标事件到不了 pointer.wasTouch —— 整套触屏控件正是靠它判定的
async function touchAt(x, y, type) {
  await send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 12, radiusY: 12, force: 1, id: 1 }],
  })
}
if (OPT.click) {
  for (const one of String(OPT.click).split(';')) {
    const [x, y] = one.split(',').map(Number)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await send('Input.dispatchMouseEvent', {
        type, x, y, button: 'left', clickCount: 1, buttons: type === 'mousePressed' ? 1 : 0,
      })
    }
    await new Promise((r) => setTimeout(r, 250))
    console.log(`点了 (${x}, ${y})`)
  }
}
if (OPT.tap) {
  for (const one of String(OPT.tap).split(';')) {
    const [x, y] = one.split(',').map(Number)
    await touchAt(x, y, 'touchStart')
    await new Promise((r) => setTimeout(r, 80))
    await touchAt(x, y, 'touchEnd')
    await new Promise((r) => setTimeout(r, 150))
    console.log(`轻点 (${x}, ${y})`)
  }
}
if (OPT.tapSel) {
  const box = await evaluate(`
    (() => {
      const el = document.querySelector(${JSON.stringify(OPT.tapSel)});
      if (!el) return 'no-el';
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return 'hidden';
      return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    })()
  `)
  if (box === 'no-el') throw new Error(`页面上没有 ${OPT.tapSel}`)
  if (box === 'hidden') throw new Error(`${OPT.tapSel} 在页面上没有尺寸（藏着的？）`)
  const c = JSON.parse(box)
  await touchAt(c.x, c.y, 'touchStart')
  await new Promise((r) => setTimeout(r, 80))
  await touchAt(c.x, c.y, 'touchEnd')
  await new Promise((r) => setTimeout(r, 300))
  console.log(`真触摸点了 ${OPT.tapSel}（${Math.round(c.x)}, ${Math.round(c.y)}）`)
}
if (OPT.drag) {
  const [x0, y0, x1, y1] = String(OPT.drag).split(',').map(Number)
  await touchAt(x0, y0, 'touchStart')
  for (let i = 1; i <= 8; i++) {
    await touchAt(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8, 'touchMove')
    await new Promise((r) => setTimeout(r, 40))
  }
  // 按住不放就截图 —— 摇杆的样子只有按住时才看得到
  console.log(`拖到 (${x1}, ${y1})，按住不放`)
}

// 探针：先打印，再截图。和「异常必须在截图之前打」同一个理由——
// 渲染出问题时 captureScreenshot 会卡住，放在后面就永远看不到探针结果
if (OPT.probe !== null) {
  const out = await evaluate(`
    (() => {
      const game = window.__game;
      const scene = game.scene.getScene('game');
      return JSON.stringify(${OPT.probe});
    })()
  `)
  console.log('探针:', out)
}

const state = await evaluate(`
  (() => {
    const s = window.__game.scene.getScene('game');
    return JSON.stringify({
      objs: s.children.list.length,
      scroll: [Math.round(s.cameras.main.scrollX), Math.round(s.cameras.main.scrollY)],
      // Phaser 自己的 actualFps 是**带启动成本的滑动平均**，不要用。
      // 烤 RenderTexture 那一帧几百毫秒，会把之后好几秒的读数一起拖低——
      // 我就是因为读了这个数，误判「7 人同屏只有 47 fps」，白差点做一轮优化。
      // 真实帧率走下面的 measureFps()，自己数 rAF。
      smoothedFps: Math.round(window.__game.loop.actualFps),
    });
  })()
`)
console.log('场景:', state)

// 帧率：**自己数 requestAnimationFrame**，而不是读 Phaser 的滑动平均。
// 在一个明确的窗口里数帧，读数与启动成本无关、可重复。
// 无头 Chromium 走的是 SwiftShader 软件渲染，绝对值偏保守，
// 所以这里跑得动 60，真机只会更好。
//
// **冻帧时跳过这个窗口。** freeze() 的意思是「把这一刻按住再拍」，而这里
// 一测就是 2 秒——tween 类特效被 tweens.pauseAll() 冻住了所以不受影响，
// 但按 `scene.time.now` 计龄的东西（脚印这类贴地痕迹）会在这 2 秒里老掉：
// Phaser 的 Clock 在 paused 时仍然更新 now，只停定时器事件。
// 踩过一次：拍脚印拍出来一片空白，探针里明明有 450 条绘制指令。
if (OPT.freeze !== null) {
  console.log('冻帧中，跳过帧率测量（那 2 秒会让按时间计龄的痕迹老掉）')
}
const fpsWindowMs = 2000
const fps = OPT.freeze !== null ? -1 : await evaluate(`
  new Promise((res) => {
    let n = 0
    const t0 = performance.now()
    const tick = () => {
      n++
      if (performance.now() - t0 < ${fpsWindowMs}) requestAnimationFrame(tick)
      else res(Math.round((n * 1000) / (performance.now() - t0)))
    }
    requestAnimationFrame(tick)
  })
`)
if (fps >= 0) console.log(`帧率: ${fps} fps（自己数 rAF，${fpsWindowMs}ms 窗口）`)

// 异常**必须在截图之前**打。渲染里抛异常往往同时让 captureScreenshot 卡住，
// 放在截图之后就永远看不到原因了——这一条是实际踩过的。
if (errors.length) {
  console.log('--- 未捕获异常 ---')
  for (const e of errors) console.log(e)
}

const shot = await send('Page.captureScreenshot', { format: 'png' })
const b64 = shot.result?.data ?? shot.result?.result?.data
if (!b64) throw new Error('截图失败')
writeFileSync(OPT.out, Buffer.from(b64, 'base64'))
console.log('截图已存', OPT.out)

ws.close()
chrome.kill()
for (const b of bots) b.close()
await h.close()
await new Promise((r) => setTimeout(r, 400))
try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 残留无所谓 */ }
process.exit(errors.length ? 1 : 0)
