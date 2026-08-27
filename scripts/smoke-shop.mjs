// 货郎买卖的端到端验收：真实服务器 + 真实 WS。
// 单测覆盖的是 handleShopBuy/handleShopSell 本身，这里验的是**协议这一段**：
// 客户端发出去的 JSON 能不能被 parseClientMsg 收下、非法的会不会被断连。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { BUYBACK, MERCHANT, NPC_RANGE, STOCK } from '../shared/npc.ts'

const h = await startServer(0, ':memory:')
const room = h.room

const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
const st = { id: null, events: [], closed: false }
ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname: '赵子龙', cls: 'jianshi' })))
ws.on('message', (d) => {
  const m = JSON.parse(d.toString())
  if (m.t === 'welcome') st.id = m.playerId
  if (m.t === 'events') st.events.push(...m.evs)
})
ws.on('close', () => { st.closed = true })

const tick = () => new Promise((r) => setTimeout(r, 60))
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

await new Promise((r) => setTimeout(r, 400))
const p = room.players.get(st.id)

// 1. 站远了买不成。出生点离货郎 125 > NPC_RANGE，本来就在范围外
p.wuzhu = 500
ws.send(JSON.stringify({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1 }))
await tick()
check('出生点够不着货郎', p.wuzhu === 500,
  `离货郎 ${Math.round(Math.hypot(p.x - MERCHANT.x, p.y - MERCHANT.y))}，范围 ${NPC_RANGE}`)

// 2. 走到摊前买两瓶
p.x = MERCHANT.x
p.y = MERCHANT.y + 30
ws.send(JSON.stringify({ t: 'shopBuy', itemId: 'jinchuangyao', count: 2 }))
await tick()
const bought = p.inventory.find((s) => s.itemId === 'jinchuangyao')
check('摊前买到金创药 ×2', bought?.count === 2 && p.wuzhu === 500 - STOCK.jinchuangyao * 2,
  `背包 ${bought?.count ?? 0} 瓶，五铢 ${p.wuzhu}`)

// 3. 卖材料换五铢
p.inventory.push({ itemId: 'diaopi', count: 3 })
const slot = p.inventory.length - 1
const before = p.wuzhu
ws.send(JSON.stringify({ t: 'shopSell', slot, count: 3 }))
await tick()
check('貂皮 ×3 卖掉换五铢', p.wuzhu === before + BUYBACK.diaopi * 3
  && !p.inventory.some((s) => s.itemId === 'diaopi'), `五铢 ${before} → ${p.wuzhu}`)

// 4. 成交要有回执。没有提示的话玩家点完按钮不知道成没成
check('买卖各报一条提示',
  st.events.filter((e) => e.type === 'notice' && /买入|卖出/.test(e.text)).length >= 2,
  st.events.filter((e) => e.type === 'notice').map((e) => e.text).join(' | '))

// 5. 伪造的物品名要被协议层挡下来并断连
ws.send(JSON.stringify({ t: 'shopBuy', itemId: 'dongwupi', count: 1 }))
await new Promise((r) => setTimeout(r, 200))
check('买一件他不卖的东西 → 连接被断', st.closed)

if (!st.closed) ws.close()
h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项未通过`)
process.exit(failures === 0 ? 0 : 1)
