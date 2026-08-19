// 冒烟测试：起真实服务器，模拟两个浏览器客户端（60Hz 采样 + 20Hz 打包发送），
// 验证 HTTP 托管页面、WS 握手、输入应用、双方互相可见。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'

const h = await startServer(0)
const base = `http://127.0.0.1:${h.port}`

// 1. HTTP 托管
const page = await fetch(base + '/')
const html = await page.text()
const jsMatch = html.match(/src="([^"]*index-[^"]*\.js)"/)
const jsRes = jsMatch ? await fetch(base + jsMatch[1]) : null
console.log('页面状态:', page.status, '| 含 #join 表单:', html.includes('id="join"'))
console.log('JS 产物:', jsRes ? jsRes.status : '未找到', jsMatch ? jsMatch[1] : '')

// 2. 两个客户端
function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, seq: 0, snaps: [], nickname }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snaps.push(m)
  })
  return st
}

const a = client('赵子龙', 'jianshi')
const b = client('张翼德', 'haojie')
await new Promise((r) => setTimeout(r, 400))

// A 按住右键跑 1 秒：60Hz 采样，每 50ms 发一包（3 条）
const startX = a.snaps.at(-1).players.find((p) => p.id === a.id).x
for (let t = 0; t < 20; t++) {
  const batch = []
  for (let i = 0; i < 3; i++) {
    batch.push({ seq: a.seq++, left: false, right: true, jump: false, attack: false, skill: false })
  }
  a.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
  await new Promise((r) => setTimeout(r, 50))
}
await new Promise((r) => setTimeout(r, 300))

const lastA = a.snaps.at(-1)
const lastB = b.snaps.at(-1)
const meInA = lastA.players.find((p) => p.id === a.id)
const aSeenByB = lastB.players.find((p) => p.id === a.id)
const bSeenByA = lastA.players.find((p) => p.id === b.id)

console.log('---')
console.log('A 起点 x:', startX.toFixed(1), '→ 跑 1 秒后 x:', meInA.x.toFixed(1),
  `(位移 ${(meInA.x - startX).toFixed(1)}px，剑侍速度 220px/s)`)
console.log('ackSeq 推进到:', lastA.ackSeq, '/ 已发', a.seq - 1)
console.log('B 的快照里看得到 A:', !!aSeenByB, '位置', aSeenByB?.x.toFixed(1))
console.log('A 的快照里看得到 B:', !!bSeenByA, '职业', bSeenByA?.cls, 'maxHp', bSeenByA?.maxHp)
console.log('A 收到快照数:', a.snaps.length, '(约 20Hz × 1.7s)')
console.log('落地了:', meInA.y.toFixed(1), '| 动画:', meInA.anim)

// 3. 怪物
const mobsFirst = a.snaps[0].mobs
const mobsLast = lastA.mobs
console.log('---')
console.log('怪物数:', mobsLast.length, '| 种类:', [...new Set(mobsLast.map((m) => m.type))].join(' '))
const moved = mobsLast.filter((m, i) => Math.abs(m.x - mobsFirst[i].x) > 1).length
console.log('在巡逻走动的怪:', moved, '/', mobsLast.length)
const chaser = mobsLast.find((m) => m.id === 'm1')
console.log('m1(竹叶青) 位置:', chaser.x.toFixed(1), '朝向:', chaser.facing,
  '| A 在', meInA.x.toFixed(1), '→ 相距', Math.abs(chaser.x - meInA.x).toFixed(1), 'px（感知 200px）')

a.ws.close()
b.ws.close()
await h.close()
