import { maxHpFor } from '../../classes'
import { equipBonus, type Equipped } from '../../equip'
import type { BountyState } from '../../bounty'
import type { Stats } from '../../stats'
import type { WaystationId } from '../../waystation'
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
  p.level = saved.level
  p.exp = saved.exp
  p.wuzhu = saved.wuzhu
  p.inventory = saved.inventory.map((s) => ({ ...s }))
  p.equipped = { ...saved.equipped }
  p.bounty = saved.bounty ? { ...saved.bounty } : null
  p.stats = { ...saved.stats }
  // 踏勘过的驿站。漏掉这一行的后果是「走遍四带之后重登，传送页又只剩中心村」——
  // 而它是只增不减的探索进度，丢了没有任何补回来的途径
  p.visited = [...saved.visited]

  // 四条属性不进存档也不进协议：存了 level 与 equipped 就够，由它们现算。
  // 这一行必须排在 equipped 之后、夹血之前
  p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
  p.hp = Math.min(saved.hp, p.maxHp)
  // 死的时候断的线，重登回满。存着 0 血让他一进来就倒在原地，
  // 等于把「死亡」这件事也存进了档，而死亡惩罚本来只是一次原地复活
  if (p.hp <= 0) p.hp = p.maxHp
}
