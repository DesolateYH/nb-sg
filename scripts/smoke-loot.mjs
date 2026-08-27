// 掉落 → C 键拾取 → 秘籍解锁技能的端到端验收。
// 走真实服务器 + 真实 WS：pickup 消息、距离校验、事件广播都是真的。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES } from '../shared/classes.ts'
import { ITEMS } from '../shared/items.ts'
import { DROP_TTL_S, PICKUP_RANGE } from '../shared/constants.ts'

const h = await startServer(0, ':memory:')
const room = h.room

const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
const st = { seq: 0, id: null, snaps: [], events: [] }
ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname: '赵子龙', cls: 'jianshi' })))
ws.on('message', (d) => {
  const m = JSON.parse(d.toString())
  if (m.t === 'welcome') st.id = m.playerId
  if (m.t === 'snapshot') st.snaps.push(m)
  if (m.t === 'events') st.events.push(...m.evs)
})

const tick = () => new Promise((r) => setTimeout(r, 60))
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

await new Promise((r) => setTimeout(r, 400))
const p = room.players.get(st.id)

// 1. 杀怪掉东西：直接调服务端的击杀路径（伤害链路已由其它脚本覆盖）。
// **人先留在中心村**——掉落是自己打死的，站过去就会被自动拾取收走，
// 那样这一步根本看不到地上的东西
const { killMob } = await import('../server/combatResolve.ts')
const m1 = room.mobs.get('m1')
killMob(room, m1, p.id, () => 0) // rand=0 → 掉落表全中
await tick()

const snapDrops = st.snaps.at(-1).drops
// 条数别写死：掉落表加一条秘籍这里就得改一次。按「竹叶青掉落表里有几项」算
const { MOBS } = await import('../shared/mobs.ts')
const expectDrops = MOBS.zhuyeqing.drops.length
check('怪死后掉落物进了快照', snapDrops.length === expectDrops,
  `${snapDrops.length}/${expectDrops}：` + snapDrops.map((d) => `${ITEMS[d.itemId].name}×${d.count}`).join(' '))
check('掉落物带 40 秒 ttl', [...room.drops.values()].every((d) => d.ttl > DROP_TTL_S - 1))
check('拥有者在范围外时不会被自动捡走', room.drops.size === expectDrops)

// 2. 自动拾取：走到死亡点，东西自己进包
const wuzhuDrop = snapDrops.find((d) => d.itemId === 'wuzhu')
p.x = m1.x
p.y = m1.y
await tick()
check('走到掉落堆里，整堆自己进包', room.drops.size === 0 && st.snaps.at(-1).drops.length === 0,
  `地上还剩 ${room.drops.size} 件`)
check('五铢自动进货币不占背包', p.wuzhu === wuzhuDrop.count,
  `五铢 ${p.wuzhu}，背包 ${p.inventory.length} 格`)
check('材料自动占一格背包', p.inventory.some((s) => s.itemId === 'xiaoducang'),
  p.inventory.map((s) => `${ITEMS[s.itemId].name}×${s.count}`).join(' '))
check('每件都推了 pickup 事件（客户端据此播音效）',
  st.events.filter((e) => e.type === 'pickup' && e.playerId === p.id).length === expectDrops)

// 3. 别人的掉落：不会自动进包，按 C 仍然捡得到
const othersId = room.nextDropId()
room.drops.set(othersId, {
  id: othersId, itemId: 'dongwupi', count: 1, x: p.x, y: p.y, ttl: DROP_TTL_S,
  ownerId: 'somebody-else',
})
await tick()
check('别人打死的怪掉的东西不会自动进包', room.drops.has(othersId))
ws.send(JSON.stringify({ t: 'pickup', dropId: othersId }))
await tick()
check('按 C 仍然能捡别人的东西（手动拾取不看归属）',
  !room.drops.has(othersId) && p.inventory.some((s) => s.itemId === 'dongwupi'))

// 4. 距离校验：远处的掉落物捡不到。
// 下面这几件都写 ownerId: null（无主）——不然它们会在下一 tick 被自动收走，
// 手动那条路的断言就落不到实处
const farId = room.nextDropId()
room.drops.set(farId, {
  id: farId, itemId: 'jinchuangyao', count: 1,
  x: p.x + PICKUP_RANGE + 300, y: p.y, ttl: DROP_TTL_S, ownerId: null,
})
ws.send(JSON.stringify({ t: 'pickup', dropId: farId }))
await tick()
check('超出 60px 拾取范围捡不到', room.drops.has(farId))
room.drops.delete(farId)

// 5. 别职业的秘籍：进背包但不解锁
const wrongId = room.nextDropId()
room.drops.set(wrongId, {
  id: wrongId, itemId: 'mj_kuangyanyong', count: 1, x: p.x, y: p.y, ttl: DROP_TTL_S,
  ownerId: null,
})
ws.send(JSON.stringify({ t: 'pickup', dropId: wrongId }))
await tick()
// 秘籍第 2 轮降级成普通材料：招式改成按等级解锁，秘籍不再解锁任何东西，
// learn 事件与「非本职业」提示一起删了。它现在就是个能进背包的杂物。
check('别职业秘籍照常进背包，没有额外提示',
  p.inventory.some((s) => s.itemId === 'mj_kuangyanyong')
  && !st.events.some((e) => e.type === 'notice' && e.text.includes('非本职业')))

const rightId = room.nextDropId()
room.drops.set(rightId, {
  id: rightId, itemId: 'mj_jiandangbahuang', count: 1, x: p.x, y: p.y, ttl: DROP_TTL_S,
  ownerId: null,
})
ws.send(JSON.stringify({ t: 'pickup', dropId: rightId }))
await tick()
check('本职业秘籍也只是进背包，不再被消耗',
  p.inventory.some((s) => s.itemId === 'mj_jiandangbahuang'))
check('没有 learn 事件了', !st.events.some((e) => e.type === 'learn'))

// 7. 背包满
const fillers = ['qingshedan', 'dongwupi', 'diaopi', 'huichengfu', 'mj_bawangfu', 'jinchuangyao']
const { addItem } = await import('../server/inventory.ts')
for (const id of fillers) addItem(p, id, 1)
const overflowId = room.nextDropId()
room.drops.set(overflowId, {
  id: overflowId, itemId: 'mj_zhenyuanruti', count: 1, x: p.x, y: p.y, ttl: DROP_TTL_S,
  ownerId: null,
})
ws.send(JSON.stringify({ t: 'pickup', dropId: overflowId }))
await tick()
const fullNotice = st.events.some((e) => e.type === 'notice' && e.text.includes('背包已满'))
check('背包满时拾取失败并提示，掉落物留在原地',
  room.drops.has(overflowId) && fullNotice,
  `背包 ${p.inventory.length}/8 格`)

// 8. D 键用金创药（走真实 useItem 消息）
p.inventory.length = 0
addItem(p, 'jinchuangyao', 2)
addItem(p, 'dongwupi', 1)
p.hp = 20
await tick()
const medSlot = st.snaps.at(-1).self.inventory.findIndex((s) => s.itemId === 'jinchuangyao')
ws.send(JSON.stringify({ t: 'useItem', slot: medSlot }))
await tick()
check('D 键用金创药回血 100 并消耗 1 个',
  p.hp === 120 && p.inventory.find((s) => s.itemId === 'jinchuangyao')?.count === 1,
  `血 20 → ${p.hp}，剩 ${p.inventory.find((s) => s.itemId === 'jinchuangyao')?.count} 个`)
check('收到 heal 事件', st.events.some((e) => e.type === 'heal' && e.targetId === p.id))

const matSlot = p.inventory.findIndex((s) => s.itemId === 'dongwupi')
ws.send(JSON.stringify({ t: 'useItem', slot: matSlot }))
await tick()
check('材料类物品用不了且不被消耗',
  p.inventory.some((s) => s.itemId === 'dongwupi') &&
  st.events.some((e) => e.type === 'notice' && e.text.includes('不能使用')))

check('快照 self.inventory 与服务端一致',
  JSON.stringify(st.snaps.at(-1).self.inventory) === JSON.stringify(p.inventory),
  st.snaps.at(-1).self.inventory.map((s) => `${ITEMS[s.itemId].name}×${s.count}`).join(' '))

ws.close()
await h.close()
console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
