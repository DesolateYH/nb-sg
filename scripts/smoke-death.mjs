// 玩家死亡与复活的端到端验收：真实服务器 20Hz 循环跑满整个倒计时。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { PLAYER_RESPAWN_S } from '../shared/constants.ts'

const h = await startServer(0, ':memory:')
const room = h.room

function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, snaps: [], events: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snaps.push(m)
    if (m.t === 'event') st.events.push(m.ev)
  })
  return st
}

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const a = client('赵子龙', 'jianshi')
const b = client('张翼德', 'haojie')
await new Promise((r) => setTimeout(r, 500))

const p = room.players.get(a.id)
const { addItem } = await import('../server/inventory.ts')
const { grantExp } = await import('../server/combatResolve.ts')
grantExp(room, a.id, 150)
addItem(p, 'jinchuangyao', 2)
p.wuzhu = 500
p.hasSkill = true
const before = {
  level: p.level, exp: p.exp, wuzhu: p.wuzhu,
  inv: JSON.stringify(p.inventory), hasSkill: p.hasSkill, maxHp: p.maxHp,
}
p.x = 1500

// 让怪把他打死：直接把血打到 1，然后靠红貂补最后一下
const { resolveMobAttack } = await import('../server/combatResolve.ts')
const m6 = room.mobs.get('m6')
p.x = m6.x - 20
p.y = m6.y - 6
p.hp = 3
resolveMobAttack(room, m6)
await new Promise((r) => setTimeout(r, 120))

check('被打死后进入死亡状态', p.dead === true && p.hp === 0)
check('复活倒计时被设上', p.respawn > 0, `${p.respawn.toFixed(2)}s（配置 ${PLAYER_RESPAWN_S}s）`)
check('收到 death 事件', a.events.some((e) => e.type === 'death' && e.kind === 'player'))

const midA = a.snaps.at(-1).players.find((x) => x.id === a.id)
const midB = b.snaps.at(-1).players.find((x) => x.id === a.id)
check('快照里 dead=true 且带倒计时', midA.dead === true && midA.respawn > 0,
  `respawn=${midA.respawn}`)
check('另一个玩家也看得到他躺地', midB.dead === true,
  `B 看到 A dead=${midB.dead} respawn=${midB.respawn}`)

// 等复活
await new Promise((r) => setTimeout(r, PLAYER_RESPAWN_S * 1000 + 500))

check('倒计时走完自动复活', p.dead === false, `hp ${p.hp}/${p.maxHp}`)
check('复活后满血', p.hp === p.maxHp)
check('复活在出生点', Math.abs(p.x - room.map.spawnX) < 5, `x=${p.x.toFixed(0)}（出生点 ${room.map.spawnX}）`)
check('不掉等级/经验/五铢/背包/已学技能',
  p.level === before.level && p.exp === before.exp && p.wuzhu === before.wuzhu &&
  JSON.stringify(p.inventory) === before.inv && p.hasSkill === before.hasSkill,
  `Lv.${p.level} exp ${p.exp} 五铢 ${p.wuzhu} 背包 ${p.inventory.length} 格`)

const finalB = b.snaps.at(-1).players.find((x) => x.id === a.id)
check('另一个玩家看到他站起来了', finalB.dead === false)

a.ws.close()
b.ws.close()
await h.close()
console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
