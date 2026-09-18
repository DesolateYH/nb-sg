// 第 8 轮「先测量」的第一半：12 / 15 / 20 / 25 级四个检查点上，
// 六职业各自已解锁的技能、当前可取得的装备与下一个目标、悬赏与配方门槛。
//
// 这一份**全部是查表**（skillsOf / EQUIPS / STOCK / ELITE_DROPS / RECIPES /
// BOUNTIES 都是纯数据与纯函数），没有随机、不需要服务端，所以结果可逐位复现。
// 需要真实 tick 的那一半在 scripts/measure-route.mjs。
//
// 退出码：查表过程中发现内部不一致（某职业在某检查点连一件能穿的兵器都没有、
// skillsOf 不是 moves 的前缀）返回 1，其余返回 0。
// **「某个检查点没有下一个目标」不算失败** —— 那正是这次要测出来的东西。

import { CLASSES, CLASS_IDS, attackCdFor, maxHpFor, powerFor, skillsOf } from '../shared/classes.ts'
import { mainAttrOf } from '../shared/attrs.ts'
import { EQUIPS, EQUIP_PARTS, PART_NAME } from '../shared/equip.ts'
import { BUYBACK, STOCK } from '../shared/npc.ts'
import { ELITE_DROPS, MOBS } from '../shared/mobs.ts'
import { RECIPES } from '../shared/craft.ts'
import { BOUNTIES } from '../shared/bounty.ts'
import { GATHER_NODES } from '../shared/gather.ts'
import { ITEMS } from '../shared/items.ts'
import { INVENTORY_SLOTS, expToNext } from '../shared/constants.ts'

const CHECKPOINTS = [12, 15, 20, 25]

let failures = 0
const fail = (msg) => { failures++; console.log(`❌ ${msg}`) }

/** 一件装备的来路。三条：货郎卖、精英掉、铁匠造 */
function sourceOf(id) {
  const out = []
  if (Object.prototype.hasOwnProperty.call(STOCK, id)) out.push(`货郎 ${STOCK[id]} 五铢`)
  if (ELITE_DROPS.some((d) => d.itemId === id)) {
    const c = ELITE_DROPS.find((d) => d.itemId === id).chance
    out.push(`精英掉落 ${Math.round(c * 100)}%/轮×2 轮`)
  }
  const r = RECIPES.find((x) => x.out === id)
  if (r) {
    out.push(`铁匠打造（${r.costs.map((c) => `${ITEMS[c.itemId].name}×${c.count}`).join(' + ')} + ${r.wuzhu} 五铢）`)
  }
  return out.length > 0 ? out.join(' / ') : '无来路'
}

/** 这件装备对这个职业有多少「有效加成」。兵器只认主属性，甲认体质，配饰认敏捷+体质 */
function gainOf(def, main) {
  if (def.part === 'weapon') return def.bonus[main] ?? 0
  if (def.part === 'armor') return (def.bonus.tizhi ?? 0)
  return (def.bonus.minjie ?? 0) * 10 + (def.bonus.tizhi ?? 0)
}

/** 这个职业穿得上的兵器（另一条属性的杖对物理职业是 0 收益，不算候选） */
function candidatesOf(part, main) {
  return Object.values(EQUIPS)
    .filter((d) => d.part === part)
    .filter((d) => part !== 'weapon' || (d.bonus[main] ?? 0) > 0)
}

function bestAt(part, main, level) {
  const list = candidatesOf(part, main).filter((d) => d.level <= level)
  if (list.length === 0) return null
  return list.reduce((a, b) => (gainOf(b, main) > gainOf(a, main) ? b : a))
}

/** 比 cur 更好的候选里门槛最低的那一件。没有就 null */
function nextBetter(part, main, cur) {
  const list = candidatesOf(part, main)
    .filter((d) => gainOf(d, main) > (cur ? gainOf(cur, main) : 0))
    .sort((a, b) => a.level - b.level || gainOf(a, main) - gainOf(b, main))
  return list[0] ?? null
}

console.log('# 第 8 轮先测量 · 检查点查表')
console.log(`# 检查点：${CHECKPOINTS.join(' / ')} 级；职业：${CLASS_IDS.join(' ')}`)
console.log(`# 随机：无（全部为纯函数与静态配置表）`)
console.log('')

// ── 0. 全局门槛一览 ────────────────────────────────────────────────
const equipLevels = [...new Set(Object.values(EQUIPS).map((d) => d.level))].sort((a, b) => a - b)
const bountyLevels = [...new Set(Object.values(BOUNTIES).map((b) => b.level))].sort((a, b) => a - b)
const recipeLevels = [...new Set(RECIPES.map((r) => r.level))].sort((a, b) => a - b)
const skillLevels = [...new Set(CLASS_IDS.flatMap((c) => CLASSES[c].moves.map((m) => m.level)))]
  .sort((a, b) => a - b)
console.log('## 0. 四张配置表的门槛分布')
console.log(`装备穿戴门槛：${equipLevels.join(' / ')}（最高 ${Math.max(...equipLevels)}）`)
console.log(`悬赏接取门槛：${bountyLevels.join(' / ')}（最高 ${Math.max(...bountyLevels)}）`)
console.log(`配方门槛：${recipeLevels.join(' / ')}`)
console.log(`技能解锁门槛：${skillLevels.join(' / ')}（最高 ${Math.max(...skillLevels)}）`)
console.log(`背包格数：${INVENTORY_SLOTS}；采集点 ${GATHER_NODES.length} 处；怪种 ${Object.keys(MOBS).length} 种`)
console.log('')

// ── 1. 逐职业逐检查点 ──────────────────────────────────────────────
for (const cls of CLASS_IDS) {
  const cfg = CLASSES[cls]
  const main = mainAttrOf(cls)
  const dmgType = main === 'wuli' ? 'phys' : 'magic'

  // skillsOf 必须是 moves 的前缀（技能栏槽位不随升级移动）
  for (const L of CHECKPOINTS) {
    const got = skillsOf(cls, L)
    const want = cfg.moves.slice(0, got.length)
    if (got.some((m, i) => m !== want[i])) fail(`${cfg.name} ${L} 级 skillsOf 不是 moves 前缀`)
  }

  console.log(`## ${cfg.name}（${cls}，主属性 ${main === 'wuli' ? '武力' : '智力'}，移速 ${cfg.speed}）`)
  for (const L of CHECKPOINTS) {
    const learned = skillsOf(cls, L)
    const next = cfg.moves.find((m) => m.level > L) ?? null
    const expGap = next
      ? Array.from({ length: next.level - L }, (_, i) => expToNext(L + i)).reduce((a, b) => a + b, 0)
      : 0

    // 这一级穿得上的一套（按有效加成取最好的那件），以及它的来路
    const set = {}
    for (const part of EQUIP_PARTS) set[part] = bestAt(part, main, L)
    const bonus = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
    for (const part of EQUIP_PARTS) {
      const d = set[part]
      if (!d) continue
      for (const k of Object.keys(bonus)) bonus[k] += d.bonus[k] ?? 0
    }
    if (!set.weapon) fail(`${cfg.name} ${L} 级没有任何能穿的兵器`)

    console.log(`### ${L} 级`)
    console.log(`  已解锁 ${learned.length} 招：` + learned
      .map((m, i) => `[${i}]${m.name}(${m.level}级/CD${m.cd}s${m.castTime > 0 ? `/蓄气${m.castTime}s` : ''})`)
      .join(' '))
    console.log(`  下一招：${next ? `${next.name}（${next.level} 级，还需 ${expGap} 经验）` : '不适用 —— 本方案范围内已学完'}`)
    for (const part of EQUIP_PARTS) {
      const d = set[part]
      const nb = nextBetter(part, main, d)
      console.log(`  ${PART_NAME[part]}：` +
        (d ? `${ITEMS[d.id].name}（${d.level} 级门槛，${sourceOf(d.id)}）` : '无') +
        `｜下一件更好的：` +
        (nb ? `${ITEMS[nb.id].name}（${nb.level} 级，${sourceOf(nb.id)}）` : '无'))
    }
    console.log(`  这一套的派生值：生命 ${maxHpFor(cls, L, bonus)}｜伤害基数 ${powerFor(cls, L, dmgType, bonus)}｜攻速 ${attackCdFor(cls, L, bonus).toFixed(2)}s`)
    console.log(`  裸装派生值：生命 ${maxHpFor(cls, L)}｜伤害基数 ${powerFor(cls, L, dmgType)}｜攻速 ${attackCdFor(cls, L).toFixed(2)}s`)

    const openB = Object.values(BOUNTIES).filter((b) => b.level <= L)
    const nextB = Object.values(BOUNTIES).filter((b) => b.level > L)
      .sort((a, b) => a.level - b.level)[0] ?? null
    console.log(`  可接悬赏 ${openB.length}/${Object.keys(BOUNTIES).length} 张（最高门槛 ${Math.max(...openB.map((b) => b.level))} 级，最高赏金 ${Math.max(...openB.map((b) => b.wuzhu))} 五铢 / ${Math.max(...openB.map((b) => b.exp))} 经验）｜下一张更高门槛的：${nextB ? `${nextB.title}（${nextB.level} 级）` : '无'}`)

    const openR = RECIPES.filter((r) => r.level <= L)
    const nextR = RECIPES.filter((r) => r.level > L).sort((a, b) => a.level - b.level)[0] ?? null
    console.log(`  可用配方 ${openR.length}/${RECIPES.length} 个｜下一个更高门槛的：${nextR ? `${ITEMS[nextR.out].name}（${nextR.level} 级）` : '无'}`)
    console.log('')
  }
}

// ── 2. 打造材料的来路与需求量 ─────────────────────────────────────
console.log('## 配方材料的来路与需求量')
const nodeCount = {}
for (const n of GATHER_NODES) nodeCount[n.item] = (nodeCount[n.item] ?? 0) + 1
const dropFrom = {}
for (const m of Object.values(MOBS)) {
  for (const d of m.drops) {
    if (!dropFrom[d.itemId]) dropFrom[d.itemId] = []
    dropFrom[d.itemId].push(`${m.name} ${Math.round(d.chance * 100)}%`)
  }
}
for (const r of RECIPES) {
  console.log(`### ${ITEMS[r.out].name}（${r.level} 级，${r.wuzhu} 五铢）`)
  for (const c of r.costs) {
    const ways = []
    if (nodeCount[c.itemId]) ways.push(`采集点 ${nodeCount[c.itemId]} 处`)
    if (dropFrom[c.itemId]) ways.push(`掉落：${dropFrom[c.itemId].join(' / ')}`)
    if (BUYBACK[c.itemId] !== undefined) ways.push(`货郎收 ${BUYBACK[c.itemId]} 五铢（只收不卖）`)
    console.log(`  ${ITEMS[c.itemId].name} ×${c.count}：${ways.join('；') || '无来路'}`)
  }
}
console.log('')

// ── 3. 一轮技能的总伤害 vs 现有怪的血量 ───────────────────────────
// 「12 级以后成长还在不在」这个问题，装备与悬赏门槛只说了一半；
// 另一半是**现有的怪够不够打**。这一段把一轮技能打出的总伤害
// 与四种怪（含精英）的血量摆在一起，是查表推的，不是实测的。
console.log('## 已学会的伤害技能各放一次的总伤害 vs 怪物血量（按该级能凑到的最好装备算）')
const HP_REF = [
  ['竹叶青', MOBS.zhuyeqing.maxHp],
  ['小猕猴', MOBS.xiaomihou.maxHp],
  ['红貂', MOBS.hongdiao.maxHp],
  ['小红猪', MOBS.xiaohongzhu.maxHp],
  ['守关精英（红貂×4）', MOBS.hongdiao.maxHp * 4],
]
console.log(`参照血量：${HP_REF.map(([n, v]) => `${n} ${v}`).join('｜')}`)
// 只算**瞬时**伤害的原型。阵法（游侠箭阵）按 interval 自动打，不是放一次算一下，
// 算进来会把「一轮打多少」这个数的意思弄混，所以单列在下面一行
const DAMAGING = ['targeted', 'self_aoe', 'projectile', 'ground_aoe', 'line_aoe']
for (const cls of CLASS_IDS) {
  const main = mainAttrOf(cls)
  const dmgType = main === 'wuli' ? 'phys' : 'magic'
  const row = []
  for (const L of CHECKPOINTS) {
    const bonus = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
    for (const part of EQUIP_PARTS) {
      const d = bestAt(part, main, L)
      if (!d) continue
      for (const k of Object.keys(bonus)) bonus[k] += d.bonus[k] ?? 0
    }
    const power = powerFor(cls, L, dmgType, bonus)
    const burst = skillsOf(cls, L)
      .filter((m) => DAMAGING.includes(m.spec.kind))
      .reduce((a, m) => a + Math.round(power * m.spec.dmgMul), 0)
    const auto = Math.round(power / attackCdFor(cls, L, bonus))
    const elite = MOBS.hongdiao.maxHp * 4
    row.push(`${L}级 各放一次共 ${burst}｜普攻 ${auto}/s｜精英 ${elite} 血需 ${((elite - burst) / auto > 0 ? ((elite - burst) / auto).toFixed(1) : '0')}s 补刀`)
  }
  console.log(`${CLASSES[cls].name}：${row.join('；')}`)
}
{
  // 阵法单列：它按 interval 自动打，一座箭阵整个存活期打多少才是可比的数
  const f = CLASSES.youxia.moves[0].spec
  const power12 = powerFor('youxia', 12, 'phys', { wuli: 14, zhili: 0, tizhi: 24, minjie: 4 })
  const hits = Math.floor(f.duration / f.interval)
  console.log(`游侠箭阵（不算进上面那个总伤害）：12 级每跳 ${Math.round(power12 * f.dmgMul)}，${f.duration}s 内最多 ${hits} 跳 = ${Math.round(power12 * f.dmgMul) * hits}`)
}
console.log('')

console.log(failures === 0 ? '查表完成，无内部不一致' : `${failures} 项内部不一致`)
process.exit(failures === 0 ? 0 : 1)
