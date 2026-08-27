// 经验与升级的端到端验收：真实服务器 + 真实 WS 客户端。
// 反复把怪拉到玩家身边砍死，看经验、等级、属性、快照里的 self 字段是否同步推进。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { maxHpFor, powerFor } from '../shared/classes.ts'
import { MOBS } from '../shared/mobs.ts'
import { expToNext } from '../shared/constants.ts'

const h = await startServer(0, ':memory:')
const room = h.room

const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
const st = { seq: 0, id: null, snaps: [], events: [] }
ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname: '赵子龙', cls: 'haojie' })))
ws.on('message', (d) => {
  const m = JSON.parse(d.toString())
  if (m.t === 'welcome') st.id = m.playerId
  if (m.t === 'snapshot') st.snaps.push(m)
  if (m.t === 'events') st.events.push(...m.evs)
})

/** 发一条命令，占一个子步 */
function send(cmd) {
  ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
}

/** 空跑 ticks 个 tick（每 tick 3 个空子步） */
async function idle(ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

await new Promise((r) => setTimeout(r, 400))
const p = room.players.get(st.id)

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

// 攻击力已经不是 PlayerState 上的字段了：出招时现算 powerFor(cls, level, dmgType)。
// 豪杰是物理职业，所以主属性是武力。
const atkOf = (lv) => powerFor('haojie', lv, 'phys')
console.log(`豪杰初始：Lv.${p.level}  ${p.hp}/${p.maxHp}  武力 ${atkOf(1)}  升级需 ${expToNext(1)} 经验`)
check('初始属性等于四属性派生值', p.maxHp === maxHpFor('haojie', 1) && atkOf(1) === 15,
  `${p.maxHp} 血 / 武力 ${atkOf(1)}`)

// 反复复活 m1（竹叶青 20 经验）并砍死它，直到升级
const target = room.mobs.get('m1')
let kills = 0
for (let round = 0; round < 8 && p.level < 2; round++) {
  target.hp = target.maxHp
  target.dead = false
  target.respawn = 0
  target.statuses.length = 0
  target.hitstop = 0
  // 锁定制：摆到射程内还得右键点它一下，不然 targeted 直接 return
  p.x = target.x - 30
  p.y = target.y
  p.attackCd = 0
  send({ type: 'attackTarget', id: 'm1' })
  // 豪杰攻速 0.6s、伤害 15，40 血的竹叶青要挨 3 下 → 至少 1.8s = 36 tick
  await idle(43)
  if (target.dead) kills++
}

const lvlEvents = st.events.filter((e) => e.type === 'levelup')
const last = st.snaps.at(-1)

console.log('---')
console.log(`击杀竹叶青 ${kills} 只 × ${MOBS.zhuyeqing.exp} 经验 = ${kills * MOBS.zhuyeqing.exp}`)
check('升到了 2 级', p.level === 2, `Lv.${p.level}，余经验 ${p.exp}`)
check('收到 levelup 事件', lvlEvents.length >= 1, `${lvlEvents.length} 次，最高 Lv.${lvlEvents.at(-1)?.level}`)
// 体质 +4 × 5 = +20 血、武力 +3，与转向四属性之前的 LEVELUP_* 逐条相同
check('升级后 maxHp +20', p.maxHp === maxHpFor('haojie', 1) + 20, `${maxHpFor('haojie', 1)} → ${p.maxHp}`)
check('升级后武力 +3', atkOf(2) === atkOf(1) + 3, `${atkOf(1)} → ${atkOf(2)}`)
check('快照 self 里经验同步', last.self.exp === p.exp && last.self.expNext === expToNext(p.level),
  `self.exp ${last.self.exp} / ${last.self.expNext}`)
check('快照 players 里等级同步', last.players.find((x) => x.id === st.id).level === p.level)

ws.close()
await h.close()
console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
