// 多招式端到端验收：真实服务器 + 真实 WS 客户端 + 真实 20Hz 循环。
//
// 三条要证的事：
//   1. 按等级解锁 —— 1 级放不出 5 级招，升上去就能放
//   2. 每招各自一个 CD —— 放 slot 0 不影响 slot 1
//   3. 越界 slot 不产生任何效果（协议层就该拒掉）
//
// 用法：npx tsx scripts/smoke-moves.mjs
// 退出码：有断言失败时非 0。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES, maxHpFor, skillsOf } from '../shared/classes.ts'

const h = await startServer(0, ':memory:')
const room = h.room

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, seq: 0, snap: null }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snap = m
  })
  return st
}
const send = (st, cmd) =>
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
async function idle(st, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

/**
 * 空转到 `pred(st.snap)` 成立为止，最多 `maxTicks` 个 tick。
 *
 * **不能用「空转固定几拍再断言」**。这个脚本原来一律 `idle(js, 2)`，
 * 靠的是「50ms × 2 一定够一次 cast 走完一个来回」。房间里的怪从 10 只涨到
 * 39 只之后，单 tick 的活变多，那个假设开始随机不成立 —— 三次里挂一次，
 * 而且挂的是「剑荡八荒放不出来」这种看着像功能坏了的断言。
 * 冒烟脚本挂得随机比不跑还糟：它会让人去改根本没坏的代码。
 */
async function until(st, pred, maxTicks = 20) {
  for (let t = 0; t < maxTicks; t++) {
    if (st.snap && pred(st.snap)) return true
    await idle(st, 1)
  }
  return st.snap ? pred(st.snap) : false
}

const js = client('剑侍甲', 'jianshi')
while (!js.id) await new Promise((r) => setTimeout(r, 20))
await idle(js, 2)

const p = room.players.get(js.id)
const m1 = room.mobs.get('m1')
p.x = m1.x - 30
p.y = m1.y

// ---- 1. 按等级解锁 ----
check('剑侍 1 级会两招（饮血剑舞 / 回风拂柳，都是官方 1 级）',
  skillsOf('jianshi', 1).length === 2,
  skillsOf('jianshi', 1).map((m) => m.name).join(' '))

send(js, { type: 'attackTarget', id: 'm1' })
await idle(js, 1)
// slot 2 是剑刃噬心，官方 5 级。**这一条只能空转固定拍数**：
// 它验的是「什么都没发生」，没有可等的条件
send(js, { type: 'cast', slot: 2 })
await idle(js, 4)
check('等级不够的槽位放不出来',
  js.snap.self.skillCds[2] === 0,
  `skillCds=${JSON.stringify(js.snap.self.skillCds)}`)

send(js, { type: 'cast', slot: 0 })
await until(js, (s) => s.self.skillCds[0] > 0)
check('1 级能放 slot 0', js.snap.self.skillCds[0] > 0,
  `slot0 CD=${js.snap.self.skillCds[0]}`)
check('放 slot 0 不影响 slot 1 的 CD —— 每招各自一个计时器',
  js.snap.self.skillCds[1] === 0)

// ---- 2. 升级后解锁 ----
p.level = 25
p.maxHp = maxHpFor('jianshi', 25)
p.hp = p.maxHp
p.skillCds.fill(0)
await idle(js, 2)
check('25 级会七招', skillsOf('jianshi', 25).length === 7)

send(js, { type: 'cast', slot: 6 })
await until(js, (s) => s.self.skillCds[6] > 0)
check('25 级能放 slot 6（剑荡八荒）', js.snap.self.skillCds[6] > 0)
check('剑荡八荒的 CD 是档位里的 10 秒',
  Math.abs(js.snap.self.skillCds[6] - CLASSES.jianshi.moves[6].cd) < 1,
  `CD=${js.snap.self.skillCds[6]} 期望 ${CLASSES.jianshi.moves[6].cd}`)

// ---- 3. 越界 slot ----
const before = js.snap.self.skillCds.map((c) => c > 0)
js.ws.send(JSON.stringify({
  t: 'input', inputs: [{ seq: js.seq++, cmd: { type: 'cast', slot: 99 } }],
}))
// 同样是「什么都没发生」，只能空转；多给几拍留余量
await idle(js, 5)
check('越界 slot 不产生任何效果（协议层就拒了整条 input）',
  JSON.stringify(js.snap.self.skillCds.map((c) => c > 0)) === JSON.stringify(before),
  JSON.stringify(js.snap.self.skillCds))

// ---- 4. 唤灵 1 级只有真言灵障，5 级才有第一个攻击技能 ----
check('唤灵 4 级只有真言灵障这一招', 
  skillsOf('huanling', 4).length === 1 && skillsOf('huanling', 4)[0].name === '真言灵障')
check('唤灵 5 级解锁灵脉结络',
  skillsOf('huanling', 5).length === 2 && skillsOf('huanling', 5)[1].name === '灵脉结络')

js.ws.close()
await h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
