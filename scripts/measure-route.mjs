// 第 8 轮「先测量」的第二半：真实服务端 tick + 真实 WebSocket + 真实 SQLite，
// 六职业在 12 / 15 / 20 / 25 级四个检查点上跑**同一条地图路线**，
// 单人与两人组队各跑一遍，记录精英击杀时间、死亡、药品、净五铢、经验与背包占用。
//
// ## 这个脚本怎么算「时间」
//
// 时间一律是**游戏内秒数** = `room.tick` 增量 × TICK_DT，不是墙上时间。
// 脚本自己调 `runTick(room)` 把世界推快（server/index.ts 里那个 20Hz 的
// setInterval 照旧在跑，它推的 tick 一样算在增量里），所以一趟 100 秒的
// 路线在墙上只花几秒，而记下来的仍是玩家会经历的那 100 秒。
//
// ## 随机怎么处理
//
// 进程启动时把 `Math.random` 换成定种子 LCG（见 SEED）。掉落表、采集数量、
// 掉落物撒开的起始角三处随机因此可逐位复现。`randomUUID` 走 node:crypto，
// 不受影响，但它只决定玩家 id。
//
// ## 玩家是脚本驱动的，不是真人
//
// 走路走 moveTo（真 A*），打怪走 attackTarget（真锁定追击），技能按
// 「槽位从小到大，CD 一到就放」的固定策略放，血低于 40% 且包里有金创药就吃。
// 这条策略没有走位、不会躲精英重击、不会风筝 —— 手感、可躲避性这类数
// **本脚本测不出来**，记录里一律标「未验」。
//
// 用法：
//   npx tsx scripts/measure-route.mjs                  跑全矩阵（6 职业 × 4 检查点 × 2 模式）
//   npx tsx scripts/measure-route.mjs --only jianshi:12:solo
//   npx tsx scripts/measure-route.mjs --repeat 5 --only jianshi:12:solo   同配置重复，看run间差异
//   npx tsx scripts/measure-route.mjs --materials       只跑打造材料环线

import fs from 'node:fs'
import WebSocket from 'ws'
import { startServer } from '../server/index.ts'
import { runTick } from '../server/loop.ts'
import { spawnAllMobs } from '../server/spawner.ts'
import { CLASSES, CLASS_IDS, maxHpFor } from '../shared/classes.ts'
import { lockRangeOf } from '../shared/combat.ts'
import { mainAttrOf } from '../shared/attrs.ts'
import { equipBonus } from '../shared/equip.ts'
import { STOCK, MERCHANT, BOARD, SMITH } from '../shared/npc.ts'
import { GATHER_NODES, gatherNodeOf } from '../shared/gather.ts'
import { MOB_SPAWNS } from '../shared/mobs.ts'
import { RECIPES } from '../shared/craft.ts'
import { BOUNTIES } from '../shared/bounty.ts'
import { ITEMS } from '../shared/items.ts'
import { INVENTORY_SLOTS, TICK_DT, TICK_RATE, expToNext } from '../shared/constants.ts'
import { parseOnlySpec, argErrorText } from '../shared/measureRouteArgs.ts'

// ── 定种子随机 ────────────────────────────────────────────────────
const SEED = 20260918
let rngState = SEED >>> 0
Math.random = () => {
  rngState = (rngState * 1664525 + 1013904223) >>> 0
  return rngState / 4294967296
}

// ── 参数 ──────────────────────────────────────────────────────────
const argv = process.argv.slice(2)
const flag = (name, dflt = null) => {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : dflt
}
const has = (name) => argv.includes(`--${name}`)

const ONLY = flag('only')
const REPEAT = Number(flag('repeat', '1'))
// --repeat 写错会变成 NaN：for 循环一圈都不跑，最后打印「单配置 ×NaN」还报成功。
// 参数写错先说人话退出，别把空结果当成测量完成。
if (!Number.isInteger(REPEAT) || REPEAT <= 0) {
  console.error('参数错误：--repeat 必须是正整数')
  process.exit(1)
}
// --only 写错时 Number(lv) 是 NaN，会把经验/等级运算整条链污染成 NaN 还报成功。
// 连值都没给（--only 排在最后）不能静默跑全矩阵，那会把单人标成「组队2」还报成功。
if (argv.includes('--only') && !ONLY) {
  console.error(argErrorText({ ok: false, reason: 'missing-value' }))
  process.exit(1)
}
if (ONLY) {
  const parsed = parseOnlySpec(ONLY)
  if (!parsed.ok) {
    console.error(argErrorText(parsed))
    process.exit(1)
  }
}
const MATERIALS_ONLY = has('materials')
/**
 * 两套角色配置。
 *   craft = 这个职业在 12 级能凑到的最好一套（打造兵器 + 玄石护心镜 + 护玉符）
 *   shop  = 只靠五铢买得到的最好一套（6 级兵器 + 皮甲 + 护玉符）
 * 两套都跑，是因为打造那套要先走完采集打造那条路，
 * 而「精英还有没有威胁」这个结论不该只在最好那套下成立。
 */
const GEARS = (flag('gear') ?? 'craft,shop').split(',')
const CHECKPOINTS = [12, 15, 20, 25]
/** 血低于这个比例就吃药 */
const POTION_AT = 0.4
/** 每趟开局在货郎那里买几瓶金创药 */
const POTIONS_PER_LAP = 3
/** 开局给多少五铢。够买药与打造，不够的话「净五铢」会被买不起药污染 */
const START_WUZHU = 3000
/** 每几个 tick 让一次事件循环，给 WS 发送与 zlib 腾出机会 */
const YIELD_EVERY = 4

const DB = `/tmp/nbsg-round8-${process.pid}.db`
let failures = 0
const fail = (msg) => { failures++; console.log(`❌ ${msg}`) }

const h = await startServer(0, DB)
const room = h.room
const PORT = h.port

const flush = () => new Promise((r) => setTimeout(r, 2))
const yieldLoop = () => new Promise((r) => setImmediate(r))
let tickCounter = 0

/** 驱动世界直到 cond() 为真或超过 maxSimS 游戏内秒数。perTick 可以发 WS 消息 */
async function until(cond, maxSimS, perTick) {
  const t0 = room.tick
  const limit = Math.ceil(maxSimS * TICK_RATE)
  while (room.tick - t0 < limit) {
    if (cond()) break
    if (perTick) {
      const sent = await perTick()
      if (sent) await flush()
    }
    runTick(room)
    if (++tickCounter % YIELD_EVERY === 0) await yieldLoop()
  }
  return { simS: (room.tick - t0) * TICK_DT, ok: cond() }
}

// ── 机器人 ────────────────────────────────────────────────────────
let botSeq = 0

async function makeBot(cls, level, gear) {
  const nickname = `测${(++botSeq).toString().padStart(3, '0')}`
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}`)
  const bot = {
    ws, cls, id: null, seq: 0, notices: [], potionsUsed: 0, bagFull: 0,
    inCombat: false, target: null, missedPickups: 0, bagFullAt: null, lapStart: 0,
    seenDrops: new Set(), slams: 0, minHpFrac: 1,
  }
  ws.on('message', (d) => {
    const s = d.toString()
    // 快照不解析：这个脚本读的是 room 里的权威状态，解析 20Hz 的快照
    // 只会把墙上时间烧在 JSON.parse 上
    if (s.startsWith('{"t":"snapshot"')) return
    const m = JSON.parse(s)
    if (m.t === 'welcome') { bot.id = m.playerId; return }
    if (m.t === 'events') {
      for (const e of m.evs) {
        // 精英重击落地。数它是为了回答「12 级以上的战斗还来不来得及见到这个机制」
        if (e.type === 'slam') { bot.slams++; continue }
        if (e.type !== 'notice' || e.playerId !== bot.id) continue
        bot.notices.push(e.text)
        if (e.text.includes('背包已满')) bot.bagFull++
      }
    }
  })
  await new Promise((res, rej) => {
    ws.on('open', () => { ws.send(JSON.stringify({ t: 'join', nickname, cls })); res() })
    ws.on('error', rej)
  })
  for (let i = 0; i < 100 && bot.id === null; i++) { runTick(room); await flush() }
  if (bot.id === null) throw new Error('join 没拿到 welcome')

  // 检查点设置：等级、装备、启动资金。这一段是**摆角色**，
  // 与现有 smoke 脚本直接改 handle.room 是同一条做法
  const p = room.players.get(bot.id)
  p.level = level
  p.exp = 0
  p.wuzhu = START_WUZHU
  p.equipped = gearSetFor(cls, gear)
  p.maxHp = maxHpFor(cls, level, equipBonus(p.equipped))
  p.hp = p.maxHp
  p.x = room.map.spawnX
  p.y = room.map.spawnY
  p.path = []
  p.moveTarget = null
  p.stats = { kills: 0, deaths: 0, bounties: 0, elites: 0 }
  bot.p = p
  return bot
}

/** 两套配置的具体三件。gear 是 'craft'（打造装备）或 'shop'（货郎装备） */
function gearSetFor(cls, gear) {
  const phys = mainAttrOf(cls) === 'wuli'
  if (gear === 'shop') {
    return {
      weapon: phys ? 'jingtiedao' : 'xuanyuzhang',
      armor: 'pijia',
      accessory: 'huyufu',
    }
  }
  return {
    weapon: phys ? 'chitiezhongjian' : 'canyufuzhang',
    armor: 'xuanshihuxin',
    accessory: 'huyufu',
  }
}

const send = (bot, obj) => { bot.ws.send(JSON.stringify(obj)) }
const sendCmd = (bot, cmd) => { send(bot, { t: 'input', inputs: [{ seq: bot.seq++, cmd }] }) }

/**
 * 发一条一次性消息（买卖 / 接悬赏 / 组队 / 打造），推 tick 直到它真的生效。
 *
 * 为什么要重发：WS 消息走真实 localhost socket，而脚本是自己在推 tick 的，
 * 「发完 + 等 2ms + 推一个 tick」偶尔赶不上消息到达。不重发的话
 * 整趟路线会在「买药失败」这种与玩法无关的地方挂掉。
 * 每次重发前先查 cond()，所以生效之后不会重复成交。
 */
async function sendAwait(bot, msg, cond, label, tries = 30) {
  for (let i = 0; i < tries; i++) {
    if (cond()) return true
    send(bot, msg)
    await flush()
    runTick(room)
  }
  if (!cond()) { fail(`${label} 没生效`); return false }
  return true
}

/** 固定策略：先吃药，再按槽位顺序放第一个 CD 到了的技能。返回是否发过消息 */
function policy(bot) {
  const p = bot.p
  if (!p || p.dead) return false

  if (p.hp < p.maxHp * POTION_AT) {
    const slot = p.inventory.findIndex((s) => s.itemId === 'jinchuangyao')
    if (slot >= 0) {
      send(bot, { t: 'useItem', slot })
      bot.potionsUsed++
      return true
    }
  }
  if (!bot.inCombat) return false
  const m = bot.target ? room.mobs.get(bot.target) : null
  const moves = CLASSES[bot.cls].moves
  for (let i = 0; i < moves.length; i++) {
    const mv = moves[i]
    if (mv.level > p.level) break
    if (p.skillCds[i] > 0) continue
    if (p.castRemain > 0) return false
    const spec = mv.spec
    if (lockRangeOf(spec) !== null) {
      if (!m || m.dead) continue
      sendCmd(bot, { type: 'cast', slot: i, targetId: m.id })
      return true
    }
    if (spec.kind === 'ground_aoe' || spec.kind === 'line_aoe'
      || spec.kind === 'arrow_field' || spec.kind === 'trap_field') {
      if (!m || m.dead) continue
      sendCmd(bot, { type: 'cast', slot: i, x: m.x, y: m.y })
      return true
    }
    if (spec.kind === 'self_aoe') {
      if (!m || m.dead) continue
      sendCmd(bot, { type: 'cast', slot: i })
      return true
    }
    if (spec.kind === 'ally_heal' || spec.kind === 'ally_area') {
      if (p.hp >= p.maxHp * 0.85) continue
      sendCmd(bot, { type: 'cast', slot: i })
      return true
    }
    if (spec.kind === 'ally_buff') {
      sendCmd(bot, { type: 'cast', slot: i })
      return true
    }
    if (spec.kind === 'dispel') {
      if (p.statuses.length === 0) continue
      sendCmd(bot, { type: 'cast', slot: i })
      return true
    }
  }
  return false
}

const policyAll = async (bots) => {
  // 每 tick 顺手记一笔背包：第一次满是在这一趟的第几秒
  const a = bots[0]
  if (a.bagFullAt === null && a.p && a.p.inventory.length >= INVENTORY_SLOTS) {
    a.bagFullAt = Number(((room.tick - a.lapStart) * TICK_DT).toFixed(1))
  }
  // 战斗中掉到过多低的血。这是「精英还有没有威胁」最直接的一条
  if (a.inCombat && a.p && a.p.maxHp > 0) {
    a.minHpFrac = Math.min(a.minHpFrac, a.p.hp / a.p.maxHp)
  }
  let sent = false
  for (const b of bots) if (policy(b)) sent = true
  return sent
}

/**
 * 自己打死的怪掉在脚边、却因为包满没能自动进包的件数。
 * autoPickup 满包时是一声不响的（见 server/loop.ts 的说明），所以
 * 「满包挡住了多少东西」只能这样数，不能靠「背包已满」那条提示。
 */
function countMissed(bot) {
  let n = 0
  for (const d of room.drops.values()) {
    if (d.ownerId !== bot.id) continue
    if (bot.seenDrops.has(d.id)) continue
    if (Math.hypot(d.x - bot.p.x, d.y - bot.p.y) > 60) continue
    bot.seenDrops.add(d.id)
    n++
  }
  return n
}

// ── 路线的四种腿 ──────────────────────────────────────────────────

async function walkTo(bots, gx, gy, label, maxSimS = 150) {
  const st = new Map()
  for (const b of bots) {
    sendCmd(b, { type: 'moveTo', x: gx, y: gy })
    st.set(b.id, { arrived: false, sends: 1, sentAt: room.tick, resend: false })
  }
  await flush()
  const r = await until(
    () => bots.every((b) => st.get(b.id).arrived),
    maxSimS,
    async () => {
      let sent = false
      for (const b of bots) {
        const s = st.get(b.id)
        if (s.arrived) continue
        const p = b.p
        if (p.dead) { s.resend = true; continue }
        if (s.resend) {
          s.resend = false
          s.sends++
          s.sentAt = room.tick
          sendCmd(b, { type: 'moveTo', x: gx, y: gy })
          sent = true
          continue
        }
        if (room.tick - s.sentAt >= 4 && p.path.length === 0 && p.moveTarget === null) {
          if (Math.hypot(p.x - gx, p.y - gy) < 80 || s.sends >= 5) s.arrived = true
          else {
            s.sends++
            s.sentAt = room.tick
            sendCmd(b, { type: 'moveTo', x: gx, y: gy })
            sent = true
          }
        }
      }
      if (await policyAll(bots)) sent = true
      return sent
    },
  )
  const dists = bots.map((b) => Math.round(Math.hypot(b.p.x - gx, b.p.y - gy)))
  if (!r.ok) fail(`${label}：${maxSimS}s 内没走到（剩余距离 ${dists.join('/')}）`)
  return { ...r, label, dists }
}

/**
 * 打某个刷新点上的怪 times 次。每次都等它重生、再发 attackTarget，
 * 「击杀时间」从发 attackTarget 那一刻起算到怪死。
 */
async function killAt(bots, spawnId, times, maxKillS = 120) {
  const kills = []
  let lastHitByMate = 0
  for (const b of bots) { b.inCombat = true; b.target = spawnId }
  for (let k = 0; k < times; k++) {
    const m = room.mobs.get(spawnId)
    if (m.dead) {
      await until(() => !room.mobs.get(spawnId).dead, 30, () => policyAll(bots))
    }
    for (const b of bots) sendCmd(b, { type: 'attackTarget', id: spawnId })
    await flush()
    const r = await until(() => room.mobs.get(spawnId).dead, maxKillS, () => policyAll(bots))
    if (!r.ok) { fail(`${spawnId} 第 ${k + 1} 次击杀超过 ${maxKillS}s`); break }
    kills.push(Number(r.simS.toFixed(2)))
    if (room.mobs.get(spawnId).lastHitBy !== bots[0].id) lastHitByMate++
    // 让掉落被自动拾取收走（autoPickup 每 tick 跑一次），再数一遍没收走的
    await until(() => false, 1, () => policyAll(bots))
    bots[0].missedPickups += countMissed(bots[0])
  }
  for (const b of bots) { b.inCombat = false; b.target = null }
  return { kills, lastHitByMate }
}

/**
 * 收一处采集点。收成功的标志是这一处进了冷却表（handleGather 先放包再进冷却）。
 * 包满或这一处还在冷却里都会一直收不到，那两种情况返回 0 而不是判失败 ——
 * 「满包收不到」正是这次要测的东西之一。
 */
async function gatherNode(bot, nodeId) {
  const n = gatherNodeOf(nodeId)
  const before = countOf(bot.p, n.item)
  const bagBlocked = () => bot.p.inventory.length >= INVENTORY_SLOTS
    && !bot.p.inventory.some((s) => s.itemId === n.item)
  for (let i = 0; i < 20; i++) {
    if (room.gatherCd.has(nodeId) || bagBlocked()) break
    send(bot, { t: 'gather', id: nodeId })
    await flush()
    runTick(room)
  }
  return countOf(bot.p, n.item) - before
}

const countOf = (p, itemId) => p.inventory.reduce((a, s) => a + (s.itemId === itemId ? s.count : 0), 0)

// ── 世界复位 ──────────────────────────────────────────────────────
function resetWorld() {
  room.mobs.clear()
  spawnAllMobs(room)
  room.drops.clear()
  room.fields.clear()
  room.projectiles.clear()
  room.gatherCd.clear()
  room.events = []
}

/** 两个人组一队。邀请与接受各等到真的生效 */
async function formParty(bots) {
  await sendAwait(bots[0], { t: 'partyInvite', id: bots[1].id },
    () => room.invites.get(bots[1].id) === bots[0].id || room.partyOf(bots[0].id).length === 2,
    '组队邀请')
  await sendAwait(bots[1], { t: 'partyAccept' },
    () => room.partyOf(bots[0].id).length === 2, '接受组队')
}

async function dropBots(bots) {
  for (const b of bots) b.ws.close()
  await new Promise((r) => setTimeout(r, 200))
}

// ── 路线定义 ──────────────────────────────────────────────────────
const spawnOf = (id) => MOB_SPAWNS.find((s) => s.id === id)
const ELITE_SPAWN = spawnOf('e1')        // 守关精英（红貂），巡逻圆心距中心村 2480
const BOAR_SPAWN = spawnOf('s1')         // 小红猪，对应 8 级悬赏「驱红猪」
const NODES = ['zhusun6', 'chitiekuang6', 'chitiekuang3']
const BOUNTY_ID = 'xiaohongzhu'

/**
 * 一趟路线（六职业、四检查点、单人与组队完全相同）：
 *   出生点 → 货郎买 3 瓶药 → 悬赏木牌接「驱红猪」→ 竹笋点采一处
 *   → 守关精英巡逻圆心，打 3 只精英 → 两处赤铁矿各采一处
 *   → 小红猪刷新点，打到悬赏够 5 只 → 回悬赏木牌交差
 */
async function runLap(cls, level, mode, gear) {
  resetWorld()
  const bots = [await makeBot(cls, level, gear)]
  if (mode === 'party') bots.push(await makeBot(cls, level, gear))
  const a = bots[0]
  const legs = []
  const t0 = room.tick
  a.lapStart = t0
  const wuzhu0 = a.p.wuzhu

  if (mode === 'party') await formParty(bots)

  legs.push(await walkTo(bots, MERCHANT.x, MERCHANT.y + 40, '到货郎'))
  for (const b of bots) {
    await sendAwait(b, { t: 'shopBuy', itemId: 'jinchuangyao', count: POTIONS_PER_LAP },
      () => countOf(b.p, 'jinchuangyao') >= POTIONS_PER_LAP, '买金创药')
  }

  legs.push(await walkTo(bots, BOARD.x, BOARD.y + 40, '到悬赏木牌'))
  await sendAwait(a, { t: 'bountyTake', id: BOUNTY_ID },
    () => a.p.bounty?.id === BOUNTY_ID, '接悬赏')

  const gathered = {}
  const nGather = gatherNodeOf(NODES[0])
  legs.push(await walkTo(bots, nGather.x, nGather.y, '到竹笋点'))
  gathered[nGather.item] = (gathered[nGather.item] ?? 0) + await gatherNode(a, NODES[0])

  legs.push(await walkTo(bots, ELITE_SPAWN.x, ELITE_SPAWN.y, '到守关精英'))
  a.minHpFrac = 1
  a.slams = 0
  const elite = await killAt(bots, ELITE_SPAWN.id, 3)
  const eliteMinHp = a.minHpFrac
  const eliteSlams = a.slams

  for (const id of NODES.slice(1)) {
    const n = gatherNodeOf(id)
    legs.push(await walkTo(bots, n.x, n.y, `到${ITEMS[n.item].name}点`))
    gathered[n.item] = (gathered[n.item] ?? 0) + await gatherNode(a, id)
  }

  legs.push(await walkTo(bots, BOAR_SPAWN.x, BOAR_SPAWN.y, '到小红猪点'))
  // **固定打 5 只**（= 悬赏要的只数），不是「打到进度够为止」。
  // 后者会让组队那一栏的路线长度被「最后一击被队友拿走」拖到两倍，
  // 单人与组队就不再是同一条路线了。组队拿不到进度这件事单独记在
  // boarStolen / bountyProgress 两栏里
  const need = BOUNTIES[BOUNTY_ID].need
  a.minHpFrac = 1
  const boar = await killAt(bots, BOAR_SPAWN.id, need)
  const boarMinHp = a.minHpFrac

  legs.push(await walkTo(bots, BOARD.x, BOARD.y + 40, '回悬赏木牌'))
  const claimable = (a.p.bounty?.killed ?? 0) >= need
  if (claimable) {
    await sendAwait(a, { t: 'bountyClaim' }, () => a.p.bounty === null, '交差')
  } else {
    // 进度没够（组队时最后一击被队友拿走），照样试一次，验服务端会拒
    send(a, { t: 'bountyClaim' })
    await flush(); runTick(room)
  }
  const claimed = a.p.bounty === null && claimable

  const out = {
    cls, level, mode, gear,
    lapS: Number(((room.tick - t0) * TICK_DT).toFixed(1)),
    walkS: Number(legs.reduce((s, l) => s + l.simS, 0).toFixed(1)),
    eliteKills: elite.kills,
    eliteStolen: elite.lastHitByMate,
    eliteMinHp: Math.round(eliteMinHp * 100),
    eliteSlams,
    boarMinHp: Math.round(boarMinHp * 100),
    boarKills: boar.kills,
    boarAttempts: boar.kills.length,
    boarStolen: boar.lastHitByMate,
    bountyProgress: `${claimable ? need : (a.p.bounty?.killed ?? 0)}/${need}`,
    claimed,
    deaths: a.p.stats.deaths,
    potionsUsed: a.potionsUsed,
    potionsLeft: countOf(a.p, 'jinchuangyao'),
    netWuzhu: a.p.wuzhu - wuzhu0,
    exp: a.p.exp + Array.from({ length: a.p.level - level }, (_, i) => expToNext(level + i)).reduce((x, y) => x + y, 0),
    levelEnd: a.p.level,
    gathered,
    bagFull: a.bagFull,
    bagFullAt: a.bagFullAt,
    missedPickups: a.missedPickups,
    bagUsed: `${a.p.inventory.length}/${INVENTORY_SLOTS}`,
  }
  await dropBots(bots)
  return out
}

// ── 打造材料环线 ──────────────────────────────────────────────────
const MAT_LOOP = [
  'zhusun6', 'zhusun3', 'zhusun4', 'lugen4', 'canyu1', 'chitiekuang7',
  'chitiekuang2', 'chitiekuang6', 'chitiekuang3', 'lugen2', 'lugen11',
]

/** 目标配方：三样材料全是采集得到的那一个，所以这条路线不掺打怪 */
const MAT_TARGET = 'xuanshihuxin'
/** 最多跑几趟环线。跑不完就照实报「N 趟还差多少」 */
const MAT_MAX_LOOPS = 4

async function runMaterialLoop(cls, level, mode, gear) {
  resetWorld()
  const bots = [await makeBot(cls, level, gear)]
  if (mode === 'party') bots.push(await makeBot(cls, level, gear))
  const a = bots[0]
  if (mode === 'party') await formParty(bots)
  const recipe = RECIPES.find((r) => r.out === MAT_TARGET)
  const done = () => recipe.costs.every((c) => countOf(a.p, c.itemId) >= c.count)

  const t0 = room.tick
  a.lapStart = t0
  const wuzhu0 = a.p.wuzhu
  const gathered = {}
  const loopTimes = []
  let walked = 0
  let emptyNodes = 0
  let loops = 0

  while (loops < MAT_MAX_LOOPS && !done()) {
    loops++
    const l0 = room.tick
    let px = a.p.x
    let py = a.p.y
    for (const id of MAT_LOOP) {
      const n = gatherNodeOf(id)
      await walkTo(bots, n.x, n.y, `采${ITEMS[n.item].name} ${id}`)
      walked += Math.hypot(n.x - px, n.y - py)
      px = n.x; py = n.y
      const got = await gatherNode(a, id)
      gathered[n.item] = (gathered[n.item] ?? 0) + got
      // 收不到只有两种原因：这一处还在 45 秒冷却里，或者包满了
      if (got === 0) emptyNodes++
    }
    loopTimes.push(Number(((room.tick - l0) * TICK_DT).toFixed(1)))
  }
  await walkTo(bots, SMITH.x, SMITH.y - 40, '回铁匠')

  const craftable = RECIPES.map((r) => ({
    out: ITEMS[r.out].name,
    missing: r.costs
      .filter((c) => countOf(a.p, c.itemId) < c.count)
      .map((c) => `${ITEMS[c.itemId].name}差${c.count - countOf(a.p, c.itemId)}`),
  }))
  let crafted = null
  if (done()) {
    const ok = await sendAwait(a, { t: 'craft', out: MAT_TARGET },
      () => a.p.inventory.some((s) => s.itemId === MAT_TARGET), '打造')
    crafted = ok ? ITEMS[MAT_TARGET].name : null
  }

  const out = {
    cls, level, mode, gear,
    target: ITEMS[MAT_TARGET].name,
    totalS: Number(((room.tick - t0) * TICK_DT).toFixed(1)),
    loops,
    loopTimes,
    nodes: MAT_LOOP.length,
    walkedPx: Math.round(walked),
    gathered,
    emptyNodes,
    deaths: a.p.stats.deaths,
    potionsUsed: a.potionsUsed,
    netWuzhu: a.p.wuzhu - wuzhu0,
    bagFull: a.bagFull,
    bagFullAt: a.bagFullAt,
    bagUsed: `${a.p.inventory.length}/${INVENTORY_SLOTS}`,
    craftable,
    crafted,
  }
  await dropBots(bots)
  return out
}

// ── 输出 ──────────────────────────────────────────────────────────
const med = (xs) => {
  if (xs.length === 0) return null
  const s = [...xs].sort((x, y) => x - y)
  const i = s.length >> 1
  return s.length % 2 ? s[i] : Number(((s[i - 1] + s[i]) / 2).toFixed(2))
}
const rng = (xs) => (xs.length ? `${Math.min(...xs)}~${Math.max(...xs)}` : '—')

function printLap(r) {
  const next = CLASSES[r.cls].moves.find((m) => m.level > r.level) ?? null
  const gap = next
    ? Array.from({ length: next.level - r.level }, (_, i) => expToNext(r.level + i)).reduce((a, b) => a + b, 0)
    : 0
  const perS = r.exp / r.lapS
  const unlock = next && perS > 0 ? `${(gap / perS / 60).toFixed(1)} 分钟（折算）` : '不适用'
  console.log([
    `${CLASSES[r.cls].name}/${r.level}/${r.mode === 'solo' ? '单人' : '组队2'}/${r.gear === 'craft' ? '打造装备' : '货郎装备'}`,
    `一趟 ${r.lapS}s`,
    `精英 中位 ${med(r.eliteKills)}s 范围 ${rng(r.eliteKills)} (n=${r.eliteKills.length}) 最低血 ${r.eliteMinHp}% 重击落地 ${r.eliteSlams} 次`,
    `小红猪 中位 ${med(r.boarKills)}s 范围 ${rng(r.boarKills)} (n=${r.boarKills.length}) 最低血 ${r.boarMinHp}%`,
    `打了 ${r.boarAttempts} 只/悬赏 ${r.bountyProgress}${r.claimed ? ' 已交差' : ' 未交差'}`,
    `队友抢到最后一击 精英${r.eliteStolen}/猪${r.boarStolen}`,
    `死 ${r.deaths}`,
    `药 用${r.potionsUsed} 剩${r.potionsLeft}`,
    `净五铢 ${r.netWuzhu >= 0 ? '+' : ''}${r.netWuzhu}`,
    `经验 ${r.exp}（${perS.toFixed(2)}/s，终 Lv.${r.levelEnd}）→ ${next ? next.name : '—'} ${unlock}`,
    `采集 ${Object.entries(r.gathered).map(([k, v]) => `${ITEMS[k].name}${v}`).join(' ') || '无'}`,
    `包 ${r.bagUsed} 首次满于 ${r.bagFullAt === null ? '未满' : r.bagFullAt + 's'}`,
    `满包漏捡 ${r.missedPickups} 件 / 手动满包提示 ${r.bagFull} 次`,
  ].join(' ｜ '))
}

function printMat(r) {
  console.log([
    `${CLASSES[r.cls].name}/${r.level}/${r.mode === 'solo' ? '单人' : '组队2'}`,
    `目标 ${r.target}`,
    `${r.loops} 趟环线共 ${r.totalS}s（每趟 ${r.loopTimes.join('/')}s）`,
    `每趟 ${r.nodes} 处采集点，直线里程合计 ${r.walkedPx}px`,
    `产出 ${Object.entries(r.gathered).map(([k, v]) => `${ITEMS[k].name}${v}`).join(' ')}`,
    `空手而回 ${r.emptyNodes} 处`,
    `死 ${r.deaths}`,
    `药 ${r.potionsUsed}`,
    `净五铢 ${r.netWuzhu >= 0 ? '+' : ''}${r.netWuzhu}`,
    `包 ${r.bagUsed} 首次满于 ${r.bagFullAt === null ? '未满' : r.bagFullAt + 's'}`,
    `造出 ${r.crafted ?? '无'}`,
    `三个方子缺口 ${r.craftable.map((c) => `${c.out}[${c.missing.join(',') || '齐'}]`).join(' ')}`,
  ].join(' ｜ '))
}

// ── 主流程 ────────────────────────────────────────────────────────
const wall0 = Date.now()
console.log(`# 第 8 轮先测量 · 真实服务端路线`)
console.log(`# 随机种子 ${SEED}（Math.random 换成定种子 LCG）｜数据库 ${DB}`)
console.log(`# 时间一律是游戏内秒数 = room.tick 增量 × ${TICK_DT}`)
console.log(`# 路线：出生点→货郎买${POTIONS_PER_LAP}瓶药→木牌接「${BOUNTIES[BOUNTY_ID].title}」→${NODES[0]}→精英${ELITE_SPAWN.id}×3→${NODES[1]}/${NODES[2]}→小红猪${BOAR_SPAWN.id}→回木牌交差`)
console.log(`# 角色配置：打造装备 = 打造出来的兵器 + 玄石护心镜 + 护玉符；货郎装备 = 6 级兵器 + 皮甲 + 护玉符`)
console.log(`# 开局 ${START_WUZHU} 五铢、经验清零、满血；血 < ${POTION_AT * 100}% 且包里有药就吃`)
console.log('')

try {
  if (MATERIALS_ONLY) {
    console.log('## 打造材料环线')
    for (const cls of ['jianshi', 'haojie']) {
      for (const mode of ['solo', 'party']) {
        printMat(await runMaterialLoop(cls, 12, mode, 'shop'))
      }
    }
  } else if (ONLY) {
    const [cls, lv, mode] = ONLY.split(':')
    console.log(`## 单配置 ×${REPEAT}`)
    const laps = []
    for (const gear of GEARS) {
      for (let i = 0; i < REPEAT; i++) {
        const r = await runLap(cls, Number(lv), mode, gear)
        laps.push(r)
        printLap(r)
      }
    }
    if (REPEAT > 1) {
      for (const gear of GEARS) {
        const g = laps.filter((r) => r.gear === gear)
        const lapS = g.map((r) => r.lapS)
        const el = g.flatMap((r) => r.eliteKills)
        const bo = g.flatMap((r) => r.boarKills)
        console.log(`重复性(${gear})：一趟 中位 ${med(lapS)}s 范围 ${rng(lapS)}（n=${lapS.length}）；精英 中位 ${med(el)}s 范围 ${rng(el)}（n=${el.length}）；小红猪 中位 ${med(bo)}s 范围 ${rng(bo)}（n=${bo.length}）`)
      }
    }
  } else {
    for (const gear of GEARS) {
      console.log(`## 全矩阵 · ${gear === 'craft' ? '打造装备' : '货郎装备'}`)
      for (const cls of CLASS_IDS) {
        for (const level of CHECKPOINTS) {
          for (const mode of ['solo', 'party']) {
            printLap(await runLap(cls, level, mode, gear))
          }
        }
        console.log('')
      }
    }
    console.log('## 打造材料环线（货郎装备，12 级）')
    for (const cls of ['jianshi', 'haojie']) {
      for (const mode of ['solo', 'party']) {
        printMat(await runMaterialLoop(cls, 12, mode, 'shop'))
      }
    }
  }
} catch (err) {
  fail(`跑挂了：${err?.stack ?? err}`)
}

await h.close()
for (const suffix of ['', '-wal', '-shm']) {
  try { fs.rmSync(DB + suffix) } catch { /* 没有就算了 */ }
}
console.log('')
console.log(`# 墙上时间 ${((Date.now() - wall0) / 1000).toFixed(1)}s`)
console.log(failures === 0 ? '测量完成，无失败项' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
