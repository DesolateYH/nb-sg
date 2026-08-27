// 冒烟测试：起真实服务器，模拟两个浏览器客户端（60Hz 子步 + 20Hz 打包发送），
// 验证 HTTP 托管页面、WS 握手、命令输入、双方互相可见、锁定普攻打死怪。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'

const h = await startServer(0, ':memory:')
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
  const st = { ws, id: null, seq: 0, snaps: [], events: [], nickname }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snaps.push(m)
    if (m.t === 'events') st.events.push(...m.evs)
  })
  return st
}

/**
 * 发一条命令，占一个子步。命令是稀疏的：绝大多数子步 cmd 为 null，
 * 但子步本身必须一个不少——seq 与子步 1:1 是和解能收敛的前提。
 */
function send(st, cmd) {
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
}

/** 空跑 ticks 个 tick（每 tick 3 个空子步），让服务器把状态推进下去 */
async function idle(st, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

const a = client('赵子龙', 'jianshi')
const b = client('张翼德', 'haojie')
await new Promise((r) => setTimeout(r, 400))

// A 右键点地往东 300px：一条命令，之后全是空子步
const me0 = a.snaps.at(-1).players.find((p) => p.id === a.id)
const startX = me0.x
send(a, { type: 'moveTo', x: me0.x + 300, y: me0.y })
await idle(a, 30)
await new Promise((r) => setTimeout(r, 300))

const lastA = a.snaps.at(-1)
const lastB = b.snaps.at(-1)
const meInA = lastA.players.find((p) => p.id === a.id)
const aSeenByB = lastB.players.find((p) => p.id === a.id)
const bSeenByA = lastA.players.find((p) => p.id === b.id)

console.log('---')
console.log('A 起点 x:', startX.toFixed(1), '→ 右键点地 +300 后 x:', meInA.x.toFixed(1),
  `(位移 ${(meInA.x - startX).toFixed(1)}px，剑侍速度 220px/s)`)
console.log('停在落点上（误差 < 4px）:', Math.abs(meInA.x - (startX + 300)) < 4)
console.log('ackSeq 推进到:', lastA.ackSeq, '/ 已发', a.seq - 1)
console.log('B 的快照里看得到 A:', !!aSeenByB, '位置', aSeenByB?.x.toFixed(1))
console.log('A 的快照里看得到 B:', !!bSeenByA, '职业', bSeenByA?.cls, 'maxHp', bSeenByA?.maxHp)
console.log('A 收到快照数:', a.snaps.length, '(约 20Hz × 1.7s)')
console.log('动画:', meInA.anim)

// 3. 怪物：绕出生点走圆，两轴都该动
const mobsFirst = a.snaps[0].mobs
const mobsLast = lastA.mobs
console.log('---')
console.log('怪物数:', mobsLast.length, '| 种类:', [...new Set(mobsLast.map((m) => m.type))].join(' '))
const movedXY = mobsLast.filter((m, i) => {
  const f = mobsFirst[i]
  return Math.hypot(m.x - f.x, m.y - f.y) > 1
}).length
const movedY = mobsLast.filter((m, i) => Math.abs(m.y - mobsFirst[i].y) > 1).length
console.log('在巡逻走动的怪:', movedXY, '/', mobsLast.length,
  '| 其中 y 也在动的:', movedY, '（横版时代 y 恒定，这个数必须 > 0）')

// 4. 战斗：A 右键点 m1，自动走过去并持续普攻
console.log('---')
const m1Before = lastA.mobs.find((m) => m.id === 'm1')
const dist0 = Math.hypot(m1Before.x - meInA.x, m1Before.y - meInA.y)
console.log('A 到 m1 距离:', dist0.toFixed(1), 'px（剑侍射程 60，得先走过去）')

send(a, { type: 'attackTarget', id: 'm1' })
await idle(a, 100) // 5 秒：够走过去再砍死
await new Promise((r) => setTimeout(r, 200))

const finalA = a.snaps.at(-1)
const finalB = b.snaps.at(-1)
const m1A = finalA.mobs.find((m) => m.id === 'm1')
const m1B = finalB.mobs.find((m) => m.id === 'm1')
const meFinal = finalA.players.find((p) => p.id === a.id)
const dmgToMob = a.events.filter((e) => e.type === 'damage' && e.targetKind === 'mob')
const dmgToPlayer = a.events.filter((e) => e.type === 'damage' && e.targetKind === 'player')
const deaths = a.events.filter((e) => e.type === 'death')

console.log('A 走到了 m1 身边:', Math.hypot(m1A.x - meFinal.x, m1A.y - meFinal.y).toFixed(1), 'px')
console.log('锁定普攻命中', dmgToMob.length, '次，单次伤害',
  dmgToMob[0]?.amount, '(剑侍 atk 12 × 1.0)')
console.log('m1 血量:', m1Before.hp, '→', m1A.hp, '| 已死:', m1A.dead)
console.log('怪死亡事件:', deaths.filter((e) => e.kind === 'mob').length, '次')
console.log('B 看到的 m1 血量:', m1B.hp, '已死:', m1B.dead, '(与 A 一致:',
  m1A.hp === m1B.hp && m1A.dead === m1B.dead, ')')
console.log('A 被怪反击:', dmgToPlayer.length, '次，A 血量', meFinal.hp, '/ 120')

a.ws.close()
b.ws.close()
await h.close()
// **必须显式退出。** 脚本头上写着「退出码：有未捕获异常时非 0，所以它同时是
// 一个冒烟检查」，但 h.close() 之后进程并不会自己结束（better-sqlite3 与 WS
// 服务器都还留着句柄），跑起来永远是超时被杀、退出码 124。
// 于是那条「退出码即结论」的约定从来没成立过。其余 smoke-*.mjs 都显式退出。
process.exit(0)
