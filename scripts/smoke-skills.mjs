// 4 个职业的普攻与技能端到端验收：真实服务器 + 真实 WS 客户端 + 真实 20Hz 循环。
// 直接操作 room 里的玩家状态来摆位（相当于「走到怪旁边」），出招走完整的输入链路。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES } from '../shared/classes.ts'
import { MOBS } from '../shared/mobs.ts'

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
    if (m.t === 'event') st.events.push(m.ev)
  })
  return st
}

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

/**
 * 清掉上一段按键。服务器在收不到新输入时会沿用上一条最多 3 tick，
 * 不清的话上一段的 attack:true 会漏进下一段测量。
 */
async function neutral(st) {
  await hold(st, {}, 5)
}

/** 把玩家摆到怪的左侧 dist px 处并朝右，同时解锁技能 */
function place(st, mobId, dist) {
  const p = room.players.get(st.id)
  const m = room.mobs.get(mobId)
  p.x = m.x - dist
  p.y = m.y - 6
  p.facing = 1
  p.hasSkill = true
  p.skillCd = 0
  p.attackCd = 0
  return { p, m }
}

function resetMob(mobId) {
  const m = room.mobs.get(mobId)
  m.hp = m.maxHp
  m.dead = false
  m.respawn = 0
  m.stun = 0
  m.slow = 0
  m.vx = 0
  return m
}

const ok = (b) => (b ? '✅' : '❌')
let failures = 0
function check(label, pass, detail) {
  if (!pass) failures++
  console.log(`${ok(pass)} ${label}${detail ? '  ' + detail : ''}`)
}

// ---- 剑侍：横剑击（melee_box）+ 剑荡八荒（self_aoe 带击退）----
const js = client('剑侍甲', 'jianshi')
await new Promise((r) => setTimeout(r, 400))

resetMob('m1')
place(js, 'm1', 30)
await hold(js, { attack: true }, 8)
let m1 = room.mobs.get('m1')
check('剑侍 横剑击 命中', m1.hp < m1.maxHp,
  `伤害 ${m1.maxHp - m1.hp}（atk ${CLASSES.jianshi.atk} × 1.0，多次命中）`)

await neutral(js)
resetMob('m1')
place(js, 'm1', 40)
const xBefore = room.mobs.get('m1').x
await hold(js, { skill: true }, 4)
m1 = room.mobs.get('m1')
const jsSpec = CLASSES.jianshi.skill
check('剑侍 剑荡八荒 范围伤害', m1.hp === m1.maxHp - Math.round(CLASSES.jianshi.atk * jsSpec.dmgMul),
  `${m1.maxHp} → ${m1.hp}（倍率 ${jsSpec.dmgMul}）`)
check('剑侍 剑荡八荒 把怪推开', m1.x > xBefore + 5,
  `x ${xBefore.toFixed(0)} → ${m1.x.toFixed(0)}（击退 ${jsSpec.knockback}）`)
js.ws.close()

// ---- 豪杰：霸王斧（melee_box + 昏迷 2s）----
const hj = client('豪杰乙', 'haojie')
await new Promise((r) => setTimeout(r, 400))
resetMob('m2')
place(hj, 'm2', 30)
await hold(hj, { skill: true }, 4)
const m2 = room.mobs.get('m2')
check('豪杰 霸王斧 命中并眩晕', m2.hp < m2.maxHp && m2.stun > 0,
  `血 ${m2.maxHp} → ${m2.hp}，昏迷剩 ${m2.stun.toFixed(2)}s`)
hj.ws.close()

// ---- 阴阳士：炽炎袭（弹丸）+ 狂炎涌（蓄气 0.6s 后落点 AOE）----
const yys = client('阴阳丙', 'yinyangshi')
await new Promise((r) => setTimeout(r, 400))

resetMob('m4')
place(yys, 'm4', 120)
await hold(yys, { attack: true }, 2)
const projSeen = room.projectiles.size
await hold(yys, { attack: false }, 8)
let m4 = room.mobs.get('m4')
check('阴阳士 炽炎袭 生成弹丸并命中', projSeen > 0 && m4.hp < m4.maxHp,
  `弹丸数 ${projSeen}，怪血 ${m4.maxHp} → ${m4.hp}`)

resetMob('m4')
const yySpec = CLASSES.yinyangshi.skill
const { p: yyP } = place(yys, 'm4', yySpec.range)
await hold(yys, { skill: true }, 2)
const casting = room.players.get(yys.id).castRemain > 0
await hold(yys, {}, 20) // 等蓄气走完
m4 = room.mobs.get('m4')
check('阴阳士 狂炎涌 有蓄气过程', casting, `按下后 castRemain > 0（配置 ${yySpec.castTime}s）`)
check('阴阳士 狂炎涌 落点 AOE 命中', m4.hp === m4.maxHp - Math.round(yyP.atk * yySpec.dmgMul),
  `${m4.maxHp} → ${m4.hp}（射程 ${yySpec.range}，半径 ${yySpec.radius}）`)
yys.ws.close()

// ---- 仙术士：寒冰刺（弹丸 + 减速）+ 真元入体（范围治疗，含队友）----
const xss = client('仙术丁', 'xianshushi')
const ally = client('队友戊', 'haojie')
await new Promise((r) => setTimeout(r, 500))

resetMob('m6')
place(xss, 'm6', 120)
await hold(xss, { attack: true }, 2)
await hold(xss, {}, 8)
const m6 = room.mobs.get('m6')
check('仙术士 寒冰刺 命中并减速', m6.hp < m6.maxHp && m6.slow > 0,
  `血 ${m6.maxHp} → ${m6.hp}，减速剩 ${m6.slow.toFixed(2)}s`)

await neutral(xss)
const healer = room.players.get(xss.id)
const friend = room.players.get(ally.id)
// 挪到没有怪的空地，否则测的是「治疗 − 怪的反击」
healer.x = 60
healer.y = room.map.spawnY
healer.hp = 40
healer.hasSkill = true
healer.skillCd = 0
friend.hp = 30
friend.x = healer.x + 60
friend.y = healer.y
const xsSpec = CLASSES.xianshushi.skill
await hold(xss, { skill: true }, 3)
check('仙术士 真元入体 奶到自己', healer.hp === 40 + xsSpec.heal, `40 → ${healer.hp}`)
check('仙术士 真元入体 奶到队友', friend.hp === 30 + xsSpec.heal, `30 → ${friend.hp}`)
const allySawHeal = ally.events.some((e) => e.type === 'heal' && e.targetId === friend.id)
check('队友自己也收到 heal 事件（服务器权威链路通）', allySawHeal)

xss.ws.close()
ally.ws.close()
await h.close()

console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
