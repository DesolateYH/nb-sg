// 存档与 token 身份的端到端验收。
// 用磁盘上的临时库，真的关服再开服，验证存档能跨进程生命周期活下来。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { unlinkSync, existsSync } from 'node:fs'
import { CLASSES, maxHpFor } from '../shared/classes.ts'

const DB = '/tmp/nb-sg-smoke-save.db'
for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

function connect(port, join) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  const st = { ws, id: null, token: null, snaps: [], events: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', ...join })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') { st.id = m.playerId; st.token = m.token }
    if (m.t === 'snapshot') st.snaps.push(m)
    if (m.t === 'event') st.events.push(m.ev)
  })
  return st
}
const settle = () => new Promise((r) => setTimeout(r, 400))

// ---- 第一次开服：练个角色出来 ----
let h = await startServer(0, DB)
const { addItem } = await import('../server/inventory.ts')
const { grantExp } = await import('../server/combatResolve.ts')

let a = connect(h.port, { nickname: '赵子龙', cls: 'jianshi' })
await settle()

const token = a.token
check('首次进入拿到 token', typeof token === 'string' && token.length > 0)
check('token 不出现在广播的玩家字段里',
  !JSON.stringify(a.snaps.at(-1).players).includes(token),
  '（token 是凭据，只能在 welcome 里单独发给本人）')

let p = h.room.players.get(a.id)
grantExp(h.room, a.id, 250)   // 1 → 3 级
addItem(p, 'jinchuangyao', 3)
addItem(p, 'dongwupi', 5)
addItem(p, 'wuzhu', 777)
p.hasSkill = true
p.hp = 90
h.room.markDirty(a.id)

const before = {
  level: p.level, exp: p.exp, maxHp: p.maxHp,
  wuzhu: p.wuzhu, hasSkill: p.hasSkill, inv: JSON.stringify(p.inventory),
}
console.log(`练成：Lv.${before.level} exp ${before.exp} maxHp ${before.maxHp} 五铢 ${before.wuzhu}`)

// 断开 → removePlayer 应立即落盘
a.ws.close()
await settle()
check('断开后玩家从房间移除', h.room.players.size === 0)

// ---- 关服再开服：跨进程生命周期 ----
await h.close()
h = await startServer(0, DB)
check('存档文件落到磁盘', existsSync(DB))

// ---- 带 token 重进 ----
a = connect(h.port, { nickname: '赵子龙', cls: 'jianshi', token })
await settle()
p = h.room.players.get(a.id)

check('等级恢复', p.level === before.level, `Lv.${p.level}`)
check('经验恢复', p.exp === before.exp, `${p.exp}`)
// 存档只存 level，maxHp 由 maxHpFor 从它重算；攻击力根本不存，出招时现算
check('maxHp 按等级重算正确', p.maxHp === before.maxHp && p.maxHp === maxHpFor(p.cls, p.level),
  `${p.maxHp}（Lv.${p.level}）`)
check('五铢恢复', p.wuzhu === before.wuzhu, `${p.wuzhu}`)
check('已学技能恢复', p.hasSkill === before.hasSkill)
check('背包恢复', JSON.stringify(p.inventory) === before.inv,
  p.inventory.map((s) => `${s.itemId}×${s.count}`).join(' '))
check('会话内的 playerId 是新的（不是 token）', a.id !== token)

// ---- 不带 token 重进：应该是全新角色 ----
const fresh = connect(h.port, { nickname: '新人', cls: 'haojie' })
await settle()
const fp = h.room.players.get(fresh.id)
check('不带 token 进来是全新 1 级角色',
  fp.level === 1 && fp.wuzhu === 0 && fp.hasSkill === false && fp.inventory.length === 0)

// ---- 带 token 但选了别的职业：保留原职业并提示 ----
a.ws.close()
await settle()
const switcher = connect(h.port, { nickname: '赵子龙', cls: 'yinyangshi', token })
await settle()
const sp = h.room.players.get(switcher.id)
const notice = switcher.events.some((e) => e.type === 'notice' && e.text.includes('已恢复原有角色'))
check('带 token 选别的职业时保留存档里的职业并提示',
  sp.cls === 'jianshi' && notice,
  `实际职业 ${CLASSES[sp.cls].name}，收到提示=${notice}`)

switcher.ws.close()
fresh.ws.close()
await h.close()
for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)

console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
