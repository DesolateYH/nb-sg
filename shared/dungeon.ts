import type { MobType } from './types'

/**
 * 副本 / 秘境 —— 定义表。
 *
 * 到这一轮为止，demo 里的「打怪」都是一张连续地图上的散怪：没有入口、
 * 没有终点、没有「这一趟打完了」的时刻。副本补的就是那个终点：一张副本
 * 分若干层，每层若干波，最后一道 boss 关。它是后续难度 / 进度 / 结算 /
 * 奖励 / 每日次数那一整套纯函数的地基，本身只放**配置与查表**，不碰协议、
 * 不进存档（真副本实例要新协议字段，见 DEFERRED.md）。
 *
 * ⚠ 所有数值都是 demo 自创。官方数值只认 qq-sanguo-official-data.md，
 * 那份文档没有副本的考据；这里只借用四带的怪种与「越往外越强」的既有事实。
 */
export type DungeonId =
  | 'zhulin_miyuan'
  | 'xigu_xianguan'
  | 'guji_youyuan'
  | 'luanshi_shenyuan'

export interface DungeonDef {
  id: DungeonId
  name: string
  desc: string
  /** 入口等级。按带递增，越往外门槛越高 */
  entryLevel: number
  /** 层数（秘境的「分层」）—— 每张至少一层 */
  layers: number
  /** 每层的波次 —— 波打完才进下一层 */
  wavesPerLayer: number
  /** 最终 boss 的怪种。必须是真怪种，否则 boss 关刷不出来 */
  bossMob: MobType
  bossName: string
}

/**
 * 四张，对应四带。层数 / 波数随带递增：竹林 1 层入门，乱石岗 3 层收尾。
 * 入口等级 1 / 4 / 7 / 10 —— 与既有悬赏（1/3/5/8）同量级但略高，
 * 因为副本要连打多波，比跑一趟悬赏更吃等级。
 */
export const DUNGEON_DEFS: Record<DungeonId, DungeonDef> = {
  zhulin_miyuan: {
    id: 'zhulin_miyuan', name: '竹林秘境', desc: '竹影重重，第一道门。',
    entryLevel: 1, layers: 1, wavesPerLayer: 2,
    bossMob: 'zhuyeqing', bossName: '竹叶青王',
  },
  xigu_xianguan: {
    id: 'xigu_xianguan', name: '溪谷险关', desc: '涉水而行，猕猴当道。',
    entryLevel: 4, layers: 2, wavesPerLayer: 2,
    bossMob: 'xiaomihou', bossName: '猕猴魁首',
  },
  guji_youyuan: {
    id: 'guji_youyuan', name: '古迹幽垣', desc: '残玉生魅，红貂守关。',
    entryLevel: 7, layers: 2, wavesPerLayer: 3,
    bossMob: 'hongdiao', bossName: '赤貂统领',
  },
  luanshi_shenyuan: {
    id: 'luanshi_shenyuan', name: '乱石深渊', desc: '赤铁灼人，红猪镇渊。',
    entryLevel: 10, layers: 3, wavesPerLayer: 3,
    bossMob: 'xiaohongzhu', bossName: '赤豕魔君',
  },
}

/** 定义 id 的枚举顺序 —— UI 列表与「下一张」都靠它，不受对象键顺序影响 */
export const DUNGEON_IDS: readonly DungeonId[] = [
  'zhulin_miyuan', 'xigu_xianguan', 'guji_youyuan', 'luanshi_shenyuan',
]

export function dungeonIds(): DungeonId[] {
  return DUNGEON_IDS.slice()
}

/**
 * id 来自客户端 / 存档，是不受信任的输入。先收窄类型再查表：
 * 数组 ['zhulin_miyuan'] 会 ToPropertyKey 成字符串绕过校验，对象同理。
 * 原型键（toString / __proto__）在普通对象上取到的是函数，必须只认自有属性。
 */
export function dungeonOf(id: DungeonId): DungeonDef | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(DUNGEON_DEFS, id)) return null
  return DUNGEON_DEFS[id] ?? null
}

export function isDungeonId(v: unknown): v is DungeonId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(DUNGEON_DEFS, v)
}

/** 一张副本的层数。坏 def 报 0，免得下游把 undefined 当层数画出 NaN */
export function dungeonLayerCount(def: DungeonDef | null): number {
  if (!def || typeof def !== 'object') return 0
  return Number.isInteger(def.layers) && def.layers > 0 ? def.layers : 0
}
