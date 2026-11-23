// 部署验证：对着**已经部署好的**站点跑一遍真实客户端流程。
// 与 scripts/smoke.mjs 的区别是那个在本机起服务器，这个只连远端，什么都不启动。
//
//   node scripts/verify-deploy.mjs http://example.com/sg/
//
// 覆盖：静态页面、JS 产物、base 前缀是否正确重写、WS 握手（反代是否透传 Upgrade）、
// join 应答、快照推送、输入是否真的被权威服务器应用、两个客户端能否互相看见。
import WebSocket from 'ws'
import { parseDeployBase } from './lib/deployArgs.mjs'
import { createChecker } from './lib/check.mjs'
import { expectAssetPrefix, bundleDownloadOk } from './lib/deployAssets.mjs'

let base, wsUrl, basePath
try {
  ({ base, wsUrl, basePath } = parseDeployBase(process.argv[2]))
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
const checker = createChecker()
const check = checker.check.bind(checker)

// ---------- 1. 静态资源 ----------
// 验的就是「站点是否健康」，fetch 自己失败时也要给可读 FAIL，
// 不能甩一栈 fetch failed —— 那会让诊断脚本看起来像坏了。
let page
try {
  page = await fetch(base)
} catch (e) {
  console.error(`FAIL  站点不可达：${e.message}`)
  process.exit(1)
}
const html = await page.text()
check('页面可访问', page.status === 200, `HTTP ${page.status}`)
check('是本游戏的页面', html.includes('id="join"') && html.includes('巴郡东郊'))

const jsMatch = html.match(/src="([^"]*index-[^"]*\.js)"/)
check('找到 JS 产物引用', !!jsMatch, jsMatch?.[1] ?? '')

// 子路径部署时资源引用必须带前缀，否则会去请求宿主站点根目录
if (basePath !== '/') {
  check('JS 路径带子路径前缀', expectAssetPrefix(jsMatch?.[1], basePath),
    `期望以 ${basePath} 开头，实际 ${jsMatch?.[1]}`)
}

if (jsMatch) {
  const jsRes = await fetch(new URL(jsMatch[1], base))
  // **量的是解压后的实际字节数，不是 content-length 头。** nginx 对 JS 开了
  // gzip，而 fetch 会自动解压并**去掉** content-length —— 读头拿到的是 0，
  // 于是这条断言在一个完全正常的部署上报红（实测 1.37 MB 的产物读成 0.00 MB）。
  const len = (await jsRes.arrayBuffer()).byteLength
  check('JS 产物可下载', bundleDownloadOk(jsRes.status, len),
    `HTTP ${jsRes.status}, ${(len / 1024 / 1024).toFixed(2)} MB`)
}

// ---------- 2. WS 客户端 ----------
function client(nickname, cls) {
  const ws = new WebSocket(wsUrl)
  const st = { ws, id: null, seq: 0, snaps: [], nickname, err: null }
  ws.on('error', (e) => { st.err = e.message })
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snaps.push(m)
  })
  return st
}

const a = client('部署验证甲', 'jianshi')
const b = client('部署验证乙', 'haojie')
await new Promise((r) => setTimeout(r, 1500))

check('WS 握手成功（反代透传了 Upgrade）', a.err === null && b.err === null,
  a.err ?? b.err ?? '')
check('收到 welcome', !!a.id && !!b.id)
check('收到快照', a.snaps.length > 0, `${a.snaps.length} 个`)

// 两个客户端都要拿到 welcome + 快照才往下走。只守 A 的话，B 被房间满 /
// 版本不符拒掉时 b.snaps 是空的，后面的 lastB.players 会抛 TypeError ——
// 而那正是这个脚本要诊断的「部署好了但有人连不进来」场景
if (!a.id || a.snaps.length === 0 || !b.id || b.snaps.length === 0) {
  console.log(`\n${checker.failed} 项失败，后续检查跳过`)
  process.exit(1)
}

// ---------- 3. 输入是否被权威服务器应用 ----------
const me0 = a.snaps.at(-1).players.find((p) => p.id === a.id)
const startX = me0.x
// 右键点地往东 300px：一条命令 + 之后全是空子步
a.ws.send(JSON.stringify({
  t: 'input',
  inputs: [{ seq: a.seq++, cmd: { type: 'moveTo', x: me0.x + 300, y: me0.y } }],
}))
for (let t = 0; t < 20; t++) {
  const batch = []
  for (let i = 0; i < 3; i++) batch.push({ seq: a.seq++, cmd: null })
  a.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
  await new Promise((r) => setTimeout(r, 50))
}
await new Promise((r) => setTimeout(r, 500))

const lastA = a.snaps.at(-1)
const lastB = b.snaps.at(-1)
const meInA = lastA.players.find((p) => p.id === a.id)
const moved = meInA.x - startX

check('输入被应用（右键点地有位移）', moved > 100, `位移 ${moved.toFixed(1)}px`)
check('ackSeq 在推进', lastA.ackSeq > 0, `ackSeq=${lastA.ackSeq} / 已发 ${a.seq - 1}`)
check('怪物已刷出', lastA.mobs.length > 0, `${lastA.mobs.length} 只`)
check('甲能看见乙', !!lastA.players.find((p) => p.id === b.id))
check('乙能看见甲', !!lastB.players.find((p) => p.id === a.id))

a.ws.close()
b.ws.close()

console.log(`\n${checker.failed === 0 ? '全部通过' : checker.failed + ' 项失败'}`)
process.exit(checker.failed === 0 ? 0 : 1)
