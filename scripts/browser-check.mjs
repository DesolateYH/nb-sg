// 用无头 Chrome 打开客户端，填昵称、点「进入游戏」，
// 通过 CDP 收集控制台输出与未捕获异常。诊断用，不属于产品代码。
import { spawn } from 'node:child_process'
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findChromium } from './lib/chromium.mjs'

const CHROME = findChromium()
const PORT = 9333
const profile = mkdtempSync(join(tmpdir(), 'nbsg-chrome-'))

// **先构建。** 服务器托管的是 dist/，改了 client/ 不 build 的话这个诊断验的是
// 上一版产物。shot.mjs 与 perf.mjs 都有这道闸，这里一直没有 —— 而它正好在
// 「音名从 SFX 表现算」那一改之后咬了一口：node 侧读到 14 个音、页面里只有 10 个，
// 报出来是一句莫名的 `Ln[e] is not iterable`。
if (process.argv.includes('--build=off')) console.log('跳过构建')
else {
  const { spawnSync } = await import('node:child_process')
  const t0 = Date.now()
  const r = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' })
  if (r.status !== 0) {
    console.error('构建失败：\n' + (r.stdout || '') + (r.stderr || ''))
    process.exit(1)
  }
  console.log(`已重新构建（${Date.now() - t0}ms）`)
}

const h = await startServer(3210, ':memory:')
console.log(`服务器 :${h.port}`)

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run',
  '--disable-gpu',
  // 无头下没有真实点击手势，不给这个标志的话 AudioContext 永远是 suspended，
  // 音效那一段就完全验不到。**只影响这个诊断脚本**，产品代码仍然靠
  // 入场页那一次真实点击来 resume
  '--autoplay-policy=no-user-gesture-required',
  '--window-size=1280,720',
  'about:blank',
], { stdio: 'ignore' })

async function cdpTargets() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await r.json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page
    } catch { /* 还没起来 */ }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('CDP 连不上')
}

const page = await cdpTargets()
const ws = new WebSocket(page.webSocketDebuggerUrl, { maxPayload: 64 * 1024 * 1024 })
await new Promise((res) => ws.once('open', res))

let msgId = 0
const pending = new Map()
const logs = []
const errors = []

ws.on('message', (raw) => {
  const m = JSON.parse(raw.toString())
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
    return
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    const text = (m.params.args || [])
      .map((a) => a.value ?? a.description ?? a.unserializableValue ?? JSON.stringify(a.preview ?? ''))
      .join(' ')
    logs.push(`[${m.params.type}] ${text}`)
  }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails
    errors.push(`${d.text} ${d.exception?.description ?? ''}`.trim())
  }
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
    errors.push(`[log] ${m.params.entry.text} ${m.params.entry.url ?? ''}`)
  }
})

function send(method, params = {}) {
  const id = ++msgId
  return new Promise((res) => {
    pending.set(id, res)
    ws.send(JSON.stringify({ id, method, params }))
  })
}

await send('Runtime.enable')
await send('Log.enable')
await send('Page.enable')

await send('Page.navigate', { url: `http://127.0.0.1:${h.port}/` })
await new Promise((r) => setTimeout(r, 2500))

async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
  if (r.result?.exceptionDetails) {
    return `【求值异常】${r.result.exceptionDetails.text} ${r.result.exceptionDetails.exception?.description ?? ''}`
  }
  return r.result?.result?.value
}

console.log('--- 加载后 ---')
console.log('页面标题:', await evaluate('document.title'))
console.log('#join 存在:', await evaluate('!!document.getElementById("join")'))
console.log('canvas 数量:', await evaluate('document.querySelectorAll("canvas").length'))

// 填昵称并提交
console.log('--- 点「进入游戏」---')
console.log(await evaluate(`
  (() => {
    const i = document.getElementById('nickname');
    i.value = '赵子龙';
    const f = document.getElementById('join');
    f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', {cancelable:true}));
    return '已提交';
  })()
`))

await new Promise((r) => setTimeout(r, 3000))

console.log('--- 提交后 ---')
// 只查 .hidden 属性不够：作者样式里的 #join{display:flex} 特异性高于
// 浏览器默认的 [hidden]{display:none}，属性为 true 但元素照样显示。
console.log('join hidden 属性:', await evaluate('document.getElementById("join").hidden'))
console.log('join 计算后的 display:', await evaluate('getComputedStyle(document.getElementById("join")).display'))
console.log('画面顶层元素:', await evaluate(
  '(()=>{const e=document.elementFromPoint(640,360);return e? e.tagName+"#"+(e.id||"")+"."+(e.className||"") : "无"})()',
))
console.log('错误提示文案:', JSON.stringify(await evaluate('document.getElementById("join-error").textContent')))
console.log('canvas 数量:', await evaluate('document.querySelectorAll("canvas").length'))
console.log('canvas 尺寸:', await evaluate('(()=>{const c=document.querySelector("canvas");return c?c.width+"x"+c.height:"无 canvas"})()'))
console.log('房间内玩家数:', h.room.players.size)

console.log('--- 音效 ---')
// **音名从 SFX 表现算，不手抄一份清单。** 原来这里写死了十个 id，
// 而表里后来加到十四个 —— 新加的四个（采集 / 打造 / 发车 / 重击）
// 一次都没被这个诊断放过，而它存在的全部意义就是「每个音都放得出来」。
{
  const { SFX, SFX_THROTTLE_MS } = await import('../client/audio/sfx.ts')
  const ids = Object.keys(SFX)
  console.log(await evaluate(`
    (async () => {
      const s = window.__sfx;
      if (!s) return '未挂载 window.__sfx';
      s.resume();
      // resume() 是异步的，同步读 state() 拿到的还是 suspended
      await new Promise((r) => setTimeout(r, 400));
      const ids = ${JSON.stringify(ids)};
      // 同名音有 ${SFX_THROTTLE_MS}ms 节流，逐个之间要等一等，
      // 不然后面几个会被自己的节流吃掉、验不到
      for (const id of ids) { s.play(id); await new Promise((r) => setTimeout(r, ${SFX_THROTTLE_MS + 10})); }
      return 'AudioContext=' + s.state() + '  音量=' + s.getVolume()
        + '  ' + ids.length + ' 个音全部 play() 未抛异常';
    })()
  `))
}

console.log('--- 控制台 ---')
if (logs.length === 0) console.log('（无输出）')
for (const l of logs.slice(-25)) console.log(l)

console.log('--- 未捕获异常 ---')
if (errors.length === 0) console.log('（无）')
for (const e of errors.slice(-15)) console.log(e)

// 场景内部状态
console.log('--- 场景状态 ---')
console.log(await evaluate(`
  (() => {
    const g = window.__game;
    if (!g) return '未挂载 window.__game';
    const s = g.scene.getScene('game');
    if (!s) return '取不到 game 场景';
    return JSON.stringify({
      active: g.scene.isActive('game'),
      visible: g.scene.isVisible('game'),
      displayObjects: s.children ? s.children.length : -1,
      cameraScroll: [Math.round(s.cameras.main.scrollX), Math.round(s.cameras.main.scrollY)],
      cameraSize: [s.cameras.main.width, s.cameras.main.height],
      scaleMode: g.scale.scaleMode,
      canvasCss: (()=>{const c=g.canvas;return c.style.width+' x '+c.style.height})(),
      canvasRect: (()=>{const r=g.canvas.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.left),Math.round(r.top)]})(),
      parentSize: (()=>{const p=document.getElementById('game');return [p.clientWidth,p.clientHeight]})(),
    });
  })()
`))

const shot = await send('Page.captureScreenshot', { format: 'png' })
if (shot.result?.result?.data || shot.result?.data) {
  const b64 = shot.result.data ?? shot.result.result.data
  const { writeFileSync } = await import('node:fs')
  writeFileSync('/tmp/nbsg-shot.png', Buffer.from(b64, 'base64'))
  console.log('截图已存 /tmp/nbsg-shot.png')
}

ws.close()
chrome.kill()
await h.close()
await new Promise((r) => setTimeout(r, 500))
try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* profile 残留无所谓 */ }
process.exit(0)
