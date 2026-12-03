import { maxHpFor } from '../../classes'
import { expToNext } from '../../constants'
import { EQUIP_PARTS, equipBonus, equipOf, type Equipped } from '../../equip'
import { sanitizeInventory } from './inventorySanitize'
import { bountyOf, isBountyId, type BountyState } from '../../bounty'
import { sanitizeStats, type Stats } from '../../stats'
import type { WaystationId } from '../../waystation'
import { sanitizeVisited } from './visitedSanitize'
import { sanitizeHomestead } from './homesteadSanitize'
import type { HomesteadLayout } from '../../homestead/types'
import type { ClassId, InventorySlot, PlayerState } from '../../types'

/**
 * 一个角色写进存档的全部内容。
 *
 * 这份类型原来长在 server/persistence.ts 里，可那意味着「存档里有什么」
 * 只有 SQLite 那一侧知道；而真正定义它的是玩家规则：哪些字段离线之后还算数、
 * 哪些是连接期的临时值。所以搬到 shared 领域层，`Store` 只是它的一个适配。
 * server/persistence.ts 继续转导出这个名字，旧的 import 路径照样成立。
 *
 * **位置、队伍、切磋、战斗临时状态一概不在这里。** 它们要么每次重登重算
 * （combat、regenAcc、path），要么按连接期的 playerId 记（队伍、切磋），
 * 存下来只会让重登恢复出一支成员全都不存在的队伍。
 */
export interface SavedProfile {
  nickname: string
  cls: ClassId
  level: number
  exp: number
  hp: number
  wuzhu: number
  inventory: InventorySlot[]
  equipped: Equipped
  bounty: BountyState | null
  stats: Stats
  /** 踏勘过的驿站。老存档里没这一列，退化成「只有中心村」 */
  visited: WaystationId[]
  /** 家园布局。老存档里没这一列，退化成空地 */
  homestead?: HomesteadLayout
}

/**
 * 从活着的角色身上取一份存档。
 *
 * **每个容器都复制一层。** 直接把 `p.inventory` 这个数组塞进存档记录的话，
 * 记录和活着的角色指向同一个数组：断线那一刻取下的「最终存档」会跟着后面的
 * `addItem` 一起变，而同凭据立即重登时更糟 —— 重登的角色和还躺在待保存表里的
 * 那条记录共用同一批对象，写盘失败后重试写下去的已经不是断线时那一份了。
 * 一层就够：里面装的都是 id、数字这些不可变的值。
 */
export function profileOf(p: PlayerState): SavedProfile {
  return {
    nickname: p.nickname,
    cls: p.cls,
    level: p.level,
    exp: p.exp,
    hp: p.hp,
    wuzhu: p.wuzhu,
    inventory: p.inventory.map((s) => ({ ...s })),
    equipped: { ...p.equipped },
    bounty: p.bounty ? { ...p.bounty } : null,
    stats: { ...p.stats },
    visited: [...p.visited],
    // 容器复制一层，理由同上：净化结果与活着的角色不能共用数组
    homestead: sanitizeHomestead(p.homestead),
  }
}

/**
 * 把一份存档恢复到刚建出来的角色身上。**顺序就是这个函数存在的理由。**
 *
 * 装备要先穿回去，生命上限才算得对，最后才用它去夹存档里的血：
 * 反过来写（先按 `maxHpFor(cls, level)` 夹一次血、再补装备那份上限）的话，
 * 一个穿着布甲、存档记着 190/190 的 3 级剑侍重登进来只有 160 血 ——
 * 布甲那 6 点体质换的 30 点上限在夹血那一刻还不存在。
 *
 * 职业不在这里恢复：`skillCds` 的长度是按职业的招式数建的，改 `cls` 这一个
 * 字段会留下一个长度对不上的冷却数组。调用方必须**用存档里的职业建角色**，
 * 带 token 却选了别的职业时以存档为准（见 server/net.ts 的 join）。
 *
 * 容器同样复制一层，理由和 `profileOf` 一样：恢复进来的角色不能和待保存表里
 * 那条记录共用数组，否则玩家进游戏后捡的每一件东西都会倒灌回那份旧快照。
 */
export function restoreProfile(p: PlayerState, saved: SavedProfile): void {
  // SQLite 的 INTEGER 列也能留下文本、负数或 Infinity；仓储类型不等于运行时校验。
  // 逐字段退回新角色起点，保留同份存档里仍然有效的背包与探索进度。
  // 尤其不能让 Infinity 经验进入升级的 while 循环。
  p.level = Number.isSafeInteger(saved.level) && saved.level >= 1 ? saved.level : 1
  p.exp = Number.isSafeInteger(saved.exp) && saved.exp >= 0 ? saved.exp : 0
  /**
   * 经验还必须落在 **[0, expToNext(level))** 里。
   *
   * 上面那道校验只挡住了非有限值，`Number.MAX_SAFE_INTEGER` 这种**有限**的
   * 巨型数照样过得去。而 `grantExp` 是 `while (p.exp >= expToNext(p.level))`
   * 逐级往上走 —— 拿 MAX_SAFE_INTEGER 当 3 级的经验，那个循环要跑约 3e13 次，
   * 每轮还往 `room.events` 里推一条 levelup：内存先爆，进程再卡死。
   * 存档是外部输入，这一类「有限但离谱」的值必须夹回合法区间。
   */
  if (p.exp >= expToNext(p.level)) p.exp = expToNext(p.level) - 1
  p.wuzhu = Number.isSafeInteger(saved.wuzhu) && saved.wuzhu >= 0 ? saved.wuzhu : 0
  // 容器字段也可能被改坏：null / 非数组时 .map / 展开会直接抛在入场路径上。
  // 退回空容器比崩掉整个 join 好 —— 背包与探索进度丢了，但角色还能进游戏。
  // 背包也按外部输入校验，与 Store.parseInventory 共用同一条净化口径。
  // 离线待保存那份是 profileOf 的原样拷贝，绕过仓储直接进来 —— 只有这里
  // 守得住，否则原型链 itemId / 坏 count / 货币格会进到活着的角色背包里。
  p.inventory = sanitizeInventory(saved.inventory)
  p.equipped = { ...saved.equipped }
  // 等级闸也要在领域入口守。仓储的 parseEquipped 只认得装备 id 与部位，
  // 没拿角色等级去比；存档被改成「1 级拿着 12 级武器」时，handleEquip 的
  // 「需要 12 级」就被绕过了，战力直接翻倍。离线待保存那份是 profileOf 的
  // 原样拷贝、不经过仓储解析，所以只有这里守得住。认不出或等级不够都脱下。
  for (const part of EQUIP_PARTS) {
    const id = p.equipped[part]
    if (id === null) continue
    const def = equipOf(id)
    if (!def || def.part !== part || def.level > p.level) p.equipped[part] = null
  }
  // 悬赏也按外部输入校验，与 Store.parseBounty 同一套规则。领域入口不能只靠
  // 仓储挡：离线待保存那份是 profileOf 的原样拷贝，绕过 parseBounty 直接进来。
  // 认不出的 id（含 toString 这类原型键）与非整数/负进度一律当作没接，
  // 超上限的夹回 need —— 否则幽灵悬赏会卡住接新任务，离谱进度能白领赏金。
  const b = saved.bounty
  p.bounty = null
  if (b && typeof b === 'object' && isBountyId(b.id)) {
    const def = bountyOf(b.id)
    if (def && Number.isInteger(b.killed) && b.killed >= 0) {
      p.bounty = { id: b.id, killed: Math.min(b.killed, def.need) }
    }
  }
  // 战绩同样按外部输入校验，与 Store.parseStats 共用口径。离线待保存那份
  // 是 profileOf 的原样拷贝，绕过仓储 —— 只有这里挡得住坏战绩进角色。
  p.stats = sanitizeStats(saved.stats)
  // 踏勘过的驿站。漏掉这一行的后果是「走遍四带之后重登，传送页又只剩中心村」——
  // 而它是只增不减的探索进度，丢了没有任何补回来的途径
  // 踏勘记录按外部输入净化：认不出的 id 丢掉、去重、保底含中心村。
  // 规则在 sanitizeVisited 里，与 Store.parseVisited 共用同一口径。
  p.visited = sanitizeVisited(saved.visited)
  // 家园布局按外部输入净化，与 Store.parseHomestead 共用同一条口径。
  // 离线待保存那份是 profileOf 的原样拷贝、绕过仓储，只有这里守得住：
  // 重叠建筑 / 超地块坐标 / 原型键 id 一律进不了角色状态
  p.homestead = sanitizeHomestead(saved.homestead)

  // 四条属性不进存档也不进协议：存了 level 与 equipped 就够，由它们现算。
  // 这一行必须排在 equipped 之后、夹血之前
  p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
  // NaN 或损坏文本经过 Math.min 仍是 NaN，下面的 <= 0 也拦不住。
  // 无法恢复的生命按重登复活处理；正常有限值仍保留受伤程度与小数。
  p.hp = Number.isFinite(saved.hp) ? Math.min(saved.hp, p.maxHp) : p.maxHp
  // 死的时候断的线，重登回满。存着 0 血让他一进来就倒在原地，
  // 等于把「死亡」这件事也存进了档，而死亡惩罚本来只是一次原地复活
  if (p.hp <= 0) p.hp = p.maxHp
}
