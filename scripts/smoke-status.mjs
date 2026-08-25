// 状态（异常）系统的端到端验收：真实服务器 + 真实 WS 客户端 + 真实 20Hz 循环。
//
// 这个脚本要证的是一件事：**DoT 由服务端权威结算，而且真的进了快照。**
// 关键手法是「打一下就停手」——之后血还在掉，就只能是状态在扣，
// 不可能是后续攻击。
//
// 用法：npx tsx scripts/smoke-status.mjs
// 退出码：有断言失败时非 0。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES } from '../shared/classes.ts'
import { MOBS } from '../shared/mobs.ts'
import { STATUSES } from '../shared/status.ts'

const h = await startServer(0, ':memory:')
const room = h.room

function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, seq: 0, snap: null, cls }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snap = m
  })
  return st
}

function send(st, cmd) {
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
}

/** 空跑 ticks 个服务器 tick（每 tick 3 个空子步，约 50ms 一个 tick） */
async function idle(st, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

/** 从最近一份快照里取那只怪 —— 这才是「进了协议」的证据，不是读 room */
function mobFromSnap(st, id) {
  return st.snap?.mobs.find((m) => m.id === id) ?? null
}

let failures = 0
function check(label, pass, detail) {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

// ---------------------------------------------------------------
// 一、炽炎袭的追魂：打一下就停手，血必须继续掉
// ---------------------------------------------------------------
const yys = client('阴阳甲', 'yinyangshi')
while (!yys.id) await new Promise((r) => setTimeout(r, 20))
await idle(yys, 2)

const MOB_ID = 'm1'
const target = room.mobs.get(MOB_ID)
target.hp = target.maxHp
target.dead = false
target.respawn = 0
target.statuses.length = 0

const me = room.players.get(yys.id)
me.x = target.x - 120
me.y = target.y
me.attackCd = 0

send(yys, { type: 'attackTarget', id: MOB_ID })
await idle(yys, 8)      // 够弹丸飞到并命中

const zhuihun = CLASSES.yinyangshi.attack.spec.applies[0]
const snapMob = mobFromSnap(yys, MOB_ID)
check('命中后怪身上有追魂，而且它进了快照',
  !!snapMob?.statuses.some((s) => s.id === 'zhuihun'),
  `快照里的状态 ${JSON.stringify(snapMob?.statuses ?? [])}`)
check('快照带的强度 = 官方 20 ÷ K',
  snapMob?.statuses.find((s) => s.id === 'zhuihun')?.mag === zhuihun.mag,
  `mag=${snapMob?.statuses.find((s) => s.id === 'zhuihun')?.mag} 期望 ${zhuihun.mag}`)

// 停手：之后血再掉就只能是追魂在扣
send(yys, { type: 'stop' })
await idle(yys, 3)
const hpAfterStop = mobFromSnap(yys, MOB_ID).hp

await idle(yys, Math.ceil(STATUSES.zhuihun.interval / 0.05) + 4)
const hpAfterOnePulse = mobFromSnap(yys, MOB_ID).hp
check('停手之后追魂仍在扣血 —— 这一条证明扣血来自状态而非后续攻击',
  hpAfterOnePulse === hpAfterStop - zhuihun.mag,
  `${hpAfterStop} → ${hpAfterOnePulse}（每跳 ${zhuihun.mag}）`)

// 跑完整个持续时间，再多给几个间隔
await idle(yys, Math.ceil(zhuihun.duration / 0.05) + 6)
const atExpiry = mobFromSnap(yys, MOB_ID)
check('追魂到期后从快照里消失',
  !atExpiry.statuses.some((s) => s.id === 'zhuihun'),
  `剩下 ${JSON.stringify(atExpiry.statuses)}`)

const hpAtExpiry = atExpiry.hp
await idle(yys, Math.ceil(STATUSES.zhuihun.interval / 0.05) + 4)
// **判据是「不再往下掉」而不是「一点不变」**：脱战回血那一轮之后，
// 没在挨打的怪本来就会慢慢回血，等号会一直不成立
check('到期后不再扣血', mobFromSnap(yys, MOB_ID).hp >= hpAtExpiry,
  `${hpAtExpiry} → ${mobFromSnap(yys, MOB_ID).hp}`)

const pulses = Math.floor(zhuihun.duration / STATUSES.zhuihun.interval)
check('总共扣的血 = 跳数 × 每跳',
  hpAfterStop - hpAtExpiry === pulses * zhuihun.mag,
  `掉了 ${hpAfterStop - hpAtExpiry}，期望 ${pulses} 跳 × ${zhuihun.mag}`)

yys.ws.close()

// ---------------------------------------------------------------
// 二、竹叶青的中毒：怪 → 玩家这条施加路径
// ---------------------------------------------------------------
const js = client('剑侍乙', 'jianshi')
while (!js.id) await new Promise((r) => setTimeout(r, 20))
await idle(js, 2)

const snake = room.mobs.get(MOB_ID)   // m1 是竹叶青
snake.hp = snake.maxHp
snake.dead = false
snake.statuses.length = 0
snake.attackCd = 0

const victim = room.players.get(js.id)
victim.hp = victim.maxHp
victim.statuses.length = 0
// 贴到蛇嘴边，让它下一个 tick 就能咬到
victim.x = snake.x + 10
victim.y = snake.y

await idle(js, 6)

const mePub = js.snap?.players.find((p) => p.id === js.id)
check('被竹叶青咬中会上中毒，而且进了快照',
  !!mePub?.statuses.some((s) => s.id === 'zhongdu'),
  `快照里的状态 ${JSON.stringify(mePub?.statuses ?? [])}`)
check('竹叶青的中毒是 demo 自创的 3 / 6',
  MOBS.zhuyeqing.applies?.[0]?.mag === 3 && MOBS.zhuyeqing.applies?.[0]?.duration === 6)

// 把玩家挪走，之后掉的血只能是毒
victim.x = room.map.spawnX
victim.y = room.map.spawnY - 400
const hpAway = victim.hp
await idle(js, Math.ceil(STATUSES.zhongdu.interval / 0.05) + 4)
check('走开之后中毒仍在扣血', victim.hp < hpAway,
  `${hpAway} → ${victim.hp}`)

js.ws.close()

// ---------------------------------------------------------------
// 三、昏迷：豪杰霸王斧命中后怪站着不动
// ---------------------------------------------------------------
const hj = client('豪杰丙', 'haojie')
while (!hj.id) await new Promise((r) => setTimeout(r, 20))
await idle(hj, 2)

const m2 = room.mobs.get('m2')
m2.hp = m2.maxHp
m2.dead = false
m2.statuses.length = 0
m2.hitstop = 0

const hjP = room.players.get(hj.id)
hjP.level = 1   // 霸王斧是官方 1 级招式
hjP.skillCds.fill(0)
hjP.x = m2.x - 30
hjP.y = m2.y

send(hj, { type: 'attackTarget', id: 'm2' })
await idle(hj, 1)
send(hj, { type: 'cast', slot: 0 })  // 霸王斧在 slot 0
await idle(hj, 3)

const m2Snap = mobFromSnap(hj, 'm2')
check('霸王斧命中后怪进入昏迷，且昏迷进了快照',
  !!m2Snap?.statuses.some((s) => s.id === 'hunmi'),
  `快照里的状态 ${JSON.stringify(m2Snap?.statuses ?? [])}`)

const x0 = m2.x
await idle(hj, 8)
check('昏迷期间怪不移动', Math.abs(m2.x - x0) < 1, `x ${x0.toFixed(1)} → ${m2.x.toFixed(1)}`)

hj.ws.close()

await h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
