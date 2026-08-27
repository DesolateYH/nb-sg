// 切磋的端到端验收：邀战 → 应战 → 互相打 → 打不死 → 血还原。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { DUEL_MIN_HP } from '../shared/duel.ts'
import { resolvePlayerAction } from '../server/combatResolve.ts'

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
    if (m.t === 'events') st.events.push(...m.evs)
  })
  return st
}

const tick = () => new Promise((r) => setTimeout(r, 110))
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const a = client('赵子龙', 'jianshi')
const b = client('张翼德', 'haojie')
await new Promise((r) => setTimeout(r, 600))
const pa = room.players.get(a.id)
const pb = room.players.get(b.id)
pa.x = room.map.spawnX; pa.y = room.map.spawnY
pb.x = room.map.spawnX + 40; pb.y = room.map.spawnY

// 1. 没切磋时打不到对方
pa.targetId = pb.id
const hpBefore = pb.hp
resolvePlayerAction(room, pa, -1)
check('没切磋时打不到别的玩家', pb.hp === hpBefore, `${hpBefore} → ${pb.hp}`)

// 2. 邀战 + 应战
a.ws.send(JSON.stringify({ t: 'duelRequest', id: b.id }))
await tick()
check('B 收到邀战提示',
  b.events.some((e) => e.type === 'notice' && e.text.includes('邀你切磋')))
check('快照里带着 duelInvitedBy', b.snaps.at(-1).self.duelInvitedBy === a.id)
b.ws.send(JSON.stringify({ t: 'duelAccept' }))
await tick()
check('两边都进了切磋', room.duelOf(a.id)?.foeId === b.id && room.duelOf(b.id)?.foeId === a.id)
check('快照里带着 duelFoe', a.snaps.at(-1).self.duelFoe === b.id)

// 3. 打到对方只剩 1 血：不会死，双方血还原
const hp0a = pa.hp
const hp0b = pb.hp
pa.targetId = pb.id
for (let i = 0; i < 60 && room.duelOf(a.id); i++) {
  pa.attackCd = 0
  resolvePlayerAction(room, pa, -1)
}
await tick()
check('打完之后对手没死', pb.dead === false)
check('血最低只到 1（切磋里）', pb.hp >= DUEL_MIN_HP)
check('切磋已结束', room.duelOf(a.id) === null)
check('双方血还原到开打那一刻', pa.hp === hp0a && pb.hp === hp0b,
  `A ${pa.hp}/${hp0a}  B ${pb.hp}/${hp0b}`)
check('两边都收到结束提示',
  a.events.some((e) => e.type === 'notice' && e.text.includes('切磋结束'))
  && b.events.some((e) => e.type === 'notice' && e.text.includes('切磋结束')))

// 4. 收手也能结束
a.ws.send(JSON.stringify({ t: 'duelRequest', id: b.id }))
await tick()
b.ws.send(JSON.stringify({ t: 'duelAccept' }))
await tick()
a.ws.send(JSON.stringify({ t: 'duelLeave' }))
await tick()
check('收手结束', room.duelOf(a.id) === null && room.duelOf(b.id) === null)

a.ws.close()
b.ws.close()
await h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项未通过`)
process.exit(failures === 0 ? 0 : 1)
