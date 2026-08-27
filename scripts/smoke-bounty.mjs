// 悬赏的端到端验收：接 → 打 → 进度 → 交差 → 重连后还在。
// 单测覆盖的是 handleBounty* 本身，这里验协议与存档那两段。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { BOUNTIES } from '../shared/bounty.ts'
import { BOARD } from '../shared/npc.ts'
import { killMob } from '../server/combatResolve.ts'

const h = await startServer(0, '/tmp/nbsg-smoke-bounty.db')
const room = h.room

function client(nickname, token) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, token: null, events: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi', token })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') { st.id = m.playerId; st.token = m.token }
    if (m.t === 'events') st.events.push(...m.evs)
  })
  return st
}

const tick = () => new Promise((r) => setTimeout(r, 90))
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const a = client('赵子龙')
await new Promise((r) => setTimeout(r, 400))
const p = room.players.get(a.id)

// 1. 站远了接不了
a.ws.send(JSON.stringify({ t: 'bountyTake', id: 'zhuyeqing' }))
await tick()
check('出生点够不着悬赏木牌', p.bounty === null,
  `离木牌 ${Math.round(Math.hypot(p.x - BOARD.x, p.y - BOARD.y))}`)

// 2. 走到木牌前接一张
p.x = BOARD.x
p.y = BOARD.y + 30
a.ws.send(JSON.stringify({ t: 'bountyTake', id: 'zhuyeqing' }))
await tick()
check('接下「清竹林」', p.bounty?.id === 'zhuyeqing' && p.bounty.killed === 0)

// 3. 打够五只
const def = BOUNTIES.zhuyeqing
const snakes = [...room.mobs.values()].filter((m) => m.type === 'zhuyeqing')
for (let i = 0; i < def.need; i++) {
  const m = snakes[i % snakes.length]
  m.dead = false
  killMob(room, m, p.id, () => 0.99)
}
await tick()
check(`进度记到 ${def.need}/${def.need}`, p.bounty.killed === def.need,
  `${p.bounty.killed}/${def.need}`)
check('打够时报一条提示',
  a.events.some((e) => e.type === 'notice' && e.text.includes('交差')))

// 4. 交差
const wuzhu = p.wuzhu
a.ws.send(JSON.stringify({ t: 'bountyClaim' }))
await tick()
check('交差拿到赏金，悬赏清空', p.wuzhu === wuzhu + def.wuzhu && p.bounty === null,
  `五铢 ${wuzhu} → ${p.wuzhu}`)

// 5. 再接一张，断线重连后进度还在
a.ws.send(JSON.stringify({ t: 'bountyTake', id: 'zhuyeqing' }))
await tick()
const m0 = snakes[0]
m0.dead = false
killMob(room, m0, p.id, () => 0.99)
await tick()
const token = a.token
a.ws.close()
await new Promise((r) => setTimeout(r, 300))
const b = client('赵子龙', token)
await new Promise((r) => setTimeout(r, 500))
const p2 = room.players.get(b.id)
check('重连后悬赏与进度都还在',
  p2.bounty?.id === 'zhuyeqing' && p2.bounty.killed === 1,
  JSON.stringify(p2.bounty))

// 6. 伪造的悬赏名要被协议层挡下来并断连
let closed = false
b.ws.on('close', () => { closed = true })
b.ws.send(JSON.stringify({ t: 'bountyTake', id: '屠龙' }))
await new Promise((r) => setTimeout(r, 250))
check('接一张不存在的悬赏 → 连接被断', closed)

if (!closed) b.ws.close()
h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项未通过`)
process.exit(failures === 0 ? 0 : 1)
