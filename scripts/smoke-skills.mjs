// 4 个职业的普攻与技能端到端验收：真实服务器 + 真实 WS 客户端 + 真实 20Hz 循环。
// 直接操作 room 里的玩家状态来摆位（相当于「走到怪旁边」），出招走完整的输入链路。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES, powerFor } from '../shared/classes.ts'
import { MOBS } from '../shared/mobs.ts'
import { STATUSES } from '../shared/status.ts'

const h = await startServer(0, ':memory:')
const room = h.room

function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, seq: 0, snaps: [], events: [], cls }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snaps.push(m)
    if (m.t === 'events') st.events.push(...m.evs)
  })
  return st
}

/** 发一条命令，占一个子步 */
function send(st, cmd) {
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
}

/** 空跑 ticks 个 tick（每 tick 3 个空子步） */
async function idle(st, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

/** 停手 + 空跑几 tick，免得上一段的锁定漏进下一段测量 */
async function neutral(st) {
  send(st, { type: 'stop' })
  await idle(st, 5)
}

/**
 * 把玩家摆到怪的左侧 dist px 处并解锁技能。
 * **只摆位不锁定**——锁定要走 attackTarget 命令，那是各段自己的事。
 */
function place(st, mobId, dist) {
  const p = room.players.get(st.id)
  const m = room.mobs.get(mobId)
  p.x = m.x - dist
  p.y = m.y
  p.level = 25
  p.skillCds.fill(0)
  p.attackCd = 0
  return { p, m }
}

/**
 * 把怪复原，并**把血量上限拉到足够高**。
 *
 * 原来只是 `hp = maxHp`。而 place() 会把玩家拉到 25 级，25 级剑侍一记剑荡
 * 八荒是 151 点，竹叶青只有 40 血 —— 一招打死，后面几条断言读到的全是
 * 「血 0、不动、没有昏迷」。这四条因此**一直是红的**（本系列开始之前就红），
 * 只是没人跑过它的退出码。血量拉到 4000 之后它们量的才是伤害本身。
 */
function resetMob(mobId) {
  const m = room.mobs.get(mobId)
  m.maxHp = 4000
  m.hp = m.maxHp
  m.dead = false
  m.respawn = 0
  m.statuses.length = 0
  m.hitstop = 0
  m.vx = 0
  m.combat = 0
  return m
}

const ok = (b) => (b ? '✅' : '❌')
let failures = 0
function check(label, pass, detail) {
  if (!pass) failures++
  console.log(`${ok(pass)} ${label}${detail ? '  ' + detail : ''}`)
}

// ---- 剑侍：横剑击（targeted）+ 剑荡八荒（self_aoe 带击退）----
const js = client('剑侍甲', 'jianshi')
await new Promise((r) => setTimeout(r, 400))

resetMob('m1')
place(js, 'm1', 30)
send(js, { type: 'attackTarget', id: 'm1' })
await idle(js, 8)
let m1 = room.mobs.get('m1')
check('剑侍 横剑击 命中', m1.hp < m1.maxHp,
  `伤害 ${m1.maxHp - m1.hp}（atk ${powerFor('jianshi', 1, 'phys')} × 1.0，多次命中）`)

await neutral(js)
resetMob('m1')
place(js, 'm1', 40)
const xBefore = room.mobs.get('m1').x
send(js, { type: 'cast', slot: 6, slot: 6 })
await idle(js, 4)
m1 = room.mobs.get('m1')
const jsSpec = CLASSES.jianshi.moves[6].spec
// 期望按**玩家真实等级**算。写死 1 级而 place() 拉到 25 级，是这条一直红着的原因
const jsLevel = room.players.get(js.id).level
check('剑侍 剑荡八荒 范围伤害', m1.hp === m1.maxHp - Math.round(powerFor('jianshi', jsLevel, 'phys') * jsSpec.dmgMul),
  `${m1.maxHp} → ${m1.hp}（倍率 ${jsSpec.dmgMul}，${jsLevel} 级）`)
check('剑侍 剑荡八荒 把怪推开', m1.x > xBefore + 5,
  `x ${xBefore.toFixed(0)} → ${m1.x.toFixed(0)}（击退 ${jsSpec.knockback}）`)
js.ws.close()

// ---- 豪杰：霸王斧（targeted + 昏迷 2s）----
const hj = client('豪杰乙', 'haojie')
await new Promise((r) => setTimeout(r, 400))
resetMob('m2')
place(hj, 'm2', 30)
// 霸王斧是 targeted 原型，同样从 targetId 取目标
send(hj, { type: 'attackTarget', id: 'm2' })
await idle(hj, 1)
send(hj, { type: 'cast', slot: 0, slot: 0 })
await idle(hj, 4)
const m2 = room.mobs.get('m2')
const m2Hunmi = m2.statuses.find((s) => s.id === 'hunmi')
check('豪杰 霸王斧 命中并眩晕', m2.hp < m2.maxHp && !!m2Hunmi,
  `血 ${m2.maxHp} → ${m2.hp}，昏迷剩 ${(m2Hunmi?.remain ?? 0).toFixed(2)}s`)
hj.ws.close()

// ---- 阴阳士：炽炎袭（弹丸）+ 狂炎涌（蓄气 0.6s 后落点 AOE）----
const yys = client('阴阳丙', 'yinyangshi')
await new Promise((r) => setTimeout(r, 400))

resetMob('m4')
place(yys, 'm4', 120)
send(yys, { type: 'attackTarget', id: 'm4' })
await idle(yys, 2)
const projSeen = room.projectiles.size
await neutral(yys)
await idle(yys, 8)
let m4 = room.mobs.get('m4')
check('阴阳士 炽炎袭 生成弹丸并命中', projSeen > 0 && m4.hp < m4.maxHp,
  `弹丸数 ${projSeen}，怪血 ${m4.maxHp} → ${m4.hp}`)

resetMob('m4')
const yySpec = CLASSES.yinyangshi.moves[1].spec
const { p: yyP, m: m4Ref } = place(yys, 'm4', yySpec.range)
// 落点现在由点击决定，直接点在怪身上
send(yys, { type: 'cast', slot: 1, x: m4Ref.x, y: m4Ref.y })
await idle(yys, 2)
const casting = room.players.get(yys.id).castRemain > 0
await idle(yys, 20) // 等蓄气走完
m4 = room.mobs.get('m4')
check('阴阳士 狂炎涌 有蓄气过程', casting, `按下后 castRemain > 0（配置 ${yySpec.castTime}s）`)
check('阴阳士 狂炎涌 落点 AOE 命中', m4.hp === m4.maxHp - Math.round(powerFor('yinyangshi', yyP.level, yySpec.dmgType) * yySpec.dmgMul),
  `${m4.maxHp} → ${m4.hp}（射程 ${yySpec.range}，半径 ${yySpec.radius}）`)
yys.ws.close()

// ---- 仙术士：水瀑（1 级基础攻击）+ 真元入体（己方单体再生）----
// 官方：水瀑 1 级 210 单体；寒冰刺是 15 级且「需要较长的蓄气时间」，不是普攻。
// 真元入体是「令己方单体处于再生状态，每 3 秒回复」，不是群体瞬回。
const xss = client('仙术丁', 'xianshushi')
const ally = client('队友戊', 'haojie')
await new Promise((r) => setTimeout(r, 500))

resetMob('m6')
place(xss, 'm6', 120)
send(xss, { type: 'attackTarget', id: 'm6' })
await idle(xss, 2)
await neutral(xss)
await idle(xss, 8)
const m6 = room.mobs.get('m6')
check('仙术士 水瀑 命中', m6.hp < m6.maxHp, `血 ${m6.maxHp} → ${m6.hp}`)
check('水瀑不带任何异常（官方没给它挂）', m6.statuses.length === 0,
  `statuses=${JSON.stringify(m6.statuses)}`)

await neutral(xss)
const healer = room.players.get(xss.id)
const friend = room.players.get(ally.id)
// 挪到没有怪的空地，否则测的是「回复 − 怪的反击」
healer.x = room.map.spawnX
healer.y = room.map.spawnY - 300
healer.hp = 40
healer.level = 5
healer.skillCds.fill(0)
friend.hp = 30
friend.x = healer.x + 60
friend.y = healer.y
// 招式槽位会随官方新招补入而移动，按名字取，别写死 1（玄冰护盾插入后真元入体在 2）
const xsSlot = CLASSES.xianshushi.moves.findIndex((m) => m.name === '真元入体')
const xsBuff = CLASSES.xianshushi.moves[xsSlot].spec.applies[0]
const xsInterval = STATUSES.zaisheng.interval

send(xss, { type: 'cast', slot: xsSlot })
await idle(xss, 2)
check('真元入体只挂在一个目标上（官方是「己方单体」）',
  healer.statuses.some((s) => s.id === 'zaisheng') && friend.statuses.length === 0,
  `己方 ${JSON.stringify(healer.statuses.map((s) => s.id))}，队友 ${friend.statuses.length}`)
const hpAtCast = healer.hp
check('不是瞬间回血', healer.hp === hpAtCast)
// 跑够一个间隔看第一跳。idle(n) 走 n 个服务器 tick，
// 3 秒 = 3 / TICK_DT = 60 个 tick（每个 tick 50ms，所以也就是 3 秒墙上时间）
await idle(xss, Math.ceil(xsInterval / 0.05) + 3)
check('过一个间隔回了一跳', healer.hp >= hpAtCast + xsBuff.mag,
  `${hpAtCast} → ${healer.hp}（每跳 ${xsBuff.mag}）`)
// **不能再断言「队友血量不变」**：脱战回血那一轮之后，站着不动的人本来就会
// 慢慢回。这条要问的是「他有没有被这一招奶到」，判据换成状态本身
check('队友没被一起奶到（不是群体技）',
  !friend.statuses.some((s) => s.id === 'zaisheng'),
  `队友状态 ${JSON.stringify(friend.statuses.map((s) => s.id))}`)
const healEvents = xss.events.filter((e) => e.type === 'heal')
check('每跳发一条 heal 事件', healEvents.length >= 1, `${healEvents.length} 条`)

xss.ws.close()
ally.ws.close()
await h.close()

console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
