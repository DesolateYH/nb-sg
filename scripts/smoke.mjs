// 冒烟测试：起真实服务器，模拟两个浏览器客户端（60Hz 采样 + 20Hz 打包发送），
// 验证 HTTP 托管页面、WS 握手、输入应用、双方互相可见。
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
    if (m.t === 'event') st.events.push(m.ev)
  })
  return st
}

/** 按住某些键跑 ticks 个 tick（每 tick 3 条输入，模拟 60Hz 采样 / 20Hz 发送） */
async function hold(st, keys, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) {
      batch.push({
        seq: st.seq++,
        left: false, right: false, jump: false, attack: false, skill: false,
        ...keys,
      })
    }
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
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

// 4. 战斗：A 站在 m1 旁边砍它
console.log('---')
const hpBefore = lastA.mobs.find((m) => m.id === 'm1').hp
// m1 在 A 左边，先按左键转身（几何 hitbox 判定，朝向错了砍空气），再原地砍
await hold(a, { left: true }, 2)
await hold(a, { attack: true }, 60) // 3 秒
await new Promise((r) => setTimeout(r, 200))

const finalA = a.snaps.at(-1)
const finalB = b.snaps.at(-1)
const m1A = finalA.mobs.find((m) => m.id === 'm1')
const m1B = finalB.mobs.find((m) => m.id === 'm1')
const dmgToMob = a.events.filter((e) => e.type === 'damage' && e.targetKind === 'mob')
const dmgToPlayer = a.events.filter((e) => e.type === 'damage' && e.targetKind === 'player')
const deaths = a.events.filter((e) => e.type === 'death')

console.log('A 砍 m1 3 秒：命中', dmgToMob.length, '次，单次伤害',
  dmgToMob[0]?.amount, '(剑侍 atk 12 × 1.0)')
console.log('m1 血量:', hpBefore, '→', m1A.hp, '| 已死:', m1A.dead)
console.log('怪死亡事件:', deaths.filter((e) => e.kind === 'mob').length, '次')
console.log('B 看到的 m1 血量:', m1B.hp, '已死:', m1B.dead, '(与 A 一致:',
  m1A.hp === m1B.hp && m1A.dead === m1B.dead, ')')
console.log('A 被怪反击:', dmgToPlayer.length, '次，A 血量',
  finalA.players.find((p) => p.id === a.id).hp, '/ 120')

a.ws.close()
b.ws.close()
await h.close()
