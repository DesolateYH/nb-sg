// 装备的端到端验收：买 → 穿 → 属性真的变了 → 存档 → 重连后还穿着。
// 单测覆盖的是 handleEquip 本身，这里验的是**协议 + 存档**那两段。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { EQUIPS } from '../shared/equip.ts'
import { MERCHANT, STOCK } from '../shared/npc.ts'
import { attackCdFor, maxHpFor } from '../shared/classes.ts'
import { equipBonus } from '../shared/equip.ts'

const h = await startServer(0, '/tmp/nbsg-smoke-equip.db')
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

const tick = () => new Promise((r) => setTimeout(r, 80))
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const a = client('赵子龙')
await new Promise((r) => setTimeout(r, 400))
const p = room.players.get(a.id)

// 1. 走到货郎摊前买一把铁剑和一件布甲
p.x = MERCHANT.x
p.y = MERCHANT.y + 30
p.wuzhu = 1000
a.ws.send(JSON.stringify({ t: 'shopBuy', itemId: 'tiejian', count: 1 }))
a.ws.send(JSON.stringify({ t: 'shopBuy', itemId: 'bujia', count: 1 }))
await tick()
check('买到铁剑与布甲', p.inventory.length === 2,
  p.inventory.map((s) => s.itemId).join(' '))

// 2. 穿上，看派生值
const hp0 = p.maxHp
const cd0 = attackCdFor(p.cls, p.level, equipBonus(p.equipped))
a.ws.send(JSON.stringify({ t: 'equip', slot: 0 }))
a.ws.send(JSON.stringify({ t: 'equip', slot: 0 }))
await tick()
check('两件都穿上了', p.equipped.weapon === 'tiejian' && p.equipped.armor === 'bujia',
  JSON.stringify(p.equipped))
check('生命上限跟着涨', p.maxHp === hp0 + EQUIPS.bujia.bonus.tizhi * 5,
  `${hp0} → ${p.maxHp}`)
check('攻速没变（铁剑加的是武力不是敏捷）',
  attackCdFor(p.cls, p.level, equipBonus(p.equipped)) === cd0)

// 3. 断线重连：装备要还在
const token = a.token
a.ws.close()
await new Promise((r) => setTimeout(r, 300))
const b = client('赵子龙', token)
await new Promise((r) => setTimeout(r, 500))
const p2 = room.players.get(b.id)
check('重连后装备还穿着', p2.equipped.weapon === 'tiejian' && p2.equipped.armor === 'bujia',
  JSON.stringify(p2.equipped))
check('重连后生命上限含装备那份',
  p2.maxHp === maxHpFor(p2.cls, p2.level, equipBonus(p2.equipped)),
  `${p2.hp}/${p2.maxHp}`)

// 4. 伪造的部位名要被协议层挡下来并断连
let closed = false
b.ws.on('close', () => { closed = true })
b.ws.send(JSON.stringify({ t: 'unequip', part: 'hat' }))
await new Promise((r) => setTimeout(r, 250))
check('脱一个不存在的部位 → 连接被断', closed)

if (!closed) b.ws.close()
h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项未通过`)
process.exit(failures === 0 ? 0 : 1)
