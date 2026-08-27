// 组队的端到端验收：两个真客户端、真 WS，邀请 → 接受 → 一起吃经验 → 退队。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { PARTY_TOTAL_MUL, partyShare } from '../shared/party.ts'
import { MOBS } from '../shared/mobs.ts'
import { killMob } from '../server/combatResolve.ts'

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

const tick = () => new Promise((r) => setTimeout(r, 100))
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
pa.level = 30
pb.level = 30

// 1. 邀请前各自单干
check('一开始谁都没组队', room.partyOf(a.id).length === 1 && room.partyOf(b.id).length === 1)

// 2. A 邀请 B，B 接受
a.ws.send(JSON.stringify({ t: 'partyInvite', id: b.id }))
await tick()
check('B 收到邀请的提示',
  b.events.some((e) => e.type === 'notice' && e.text.includes('邀请你组队')))
check('快照里带着 invitedBy', b.snaps.at(-1).self.invitedBy === a.id)
b.ws.send(JSON.stringify({ t: 'partyAccept' }))
await tick()
check('两个人一队', room.partyOf(a.id).length === 2)
check('快照里的 party 两端一致',
  a.snaps.at(-1).self.party.length === 2 && b.snaps.at(-1).self.party.length === 2,
  JSON.stringify(a.snaps.at(-1).self.party))

// 3. A 杀怪，两个人都涨经验
const m = [...room.mobs.values()].find((x) => x.type === 'zhuyeqing')
pa.x = m.x; pa.y = m.y + 30
pb.x = m.x; pb.y = m.y + 60
killMob(room, m, pa.id, () => 0.99)
await tick()
const each = partyShare(MOBS.zhuyeqing.exp, 2)
check(`经验按 ${PARTY_TOTAL_MUL} 倍总量分账，每人 ${each}`,
  pa.exp === each && pb.exp === each, `A ${pa.exp} / B ${pb.exp}`)
check('两人合计多于单人独得', pa.exp + pb.exp > MOBS.zhuyeqing.exp,
  `${pa.exp + pb.exp} > ${MOBS.zhuyeqing.exp}`)

// 4. B 退队
b.ws.send(JSON.stringify({ t: 'partyLeave' }))
await tick()
check('退队后各走各的', room.partyOf(a.id).length === 1 && room.partyOf(b.id).length === 1)
check('队伍不留空壳', room.parties.size === 0)

// 5. A 断线，队伍要清干净
a.ws.send(JSON.stringify({ t: 'partyInvite', id: b.id }))
await tick()
b.ws.send(JSON.stringify({ t: 'partyAccept' }))
await tick()
a.ws.close()
await new Promise((r) => setTimeout(r, 300))
check('断线的人自动退队', room.partyOf(b.id).length === 1)

b.ws.close()
await h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项未通过`)
process.exit(failures === 0 ? 0 : 1)
