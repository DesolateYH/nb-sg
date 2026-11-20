import type { ItemId } from '../types'

/**
 * 家园模块的公共类型。
 *
 * 整套家园是**纯数据派生**：不进协议、不进存档。判据全部来自一份布局
 * （建筑列表 + 扩建次数），两端各算各的 —— 和「属性从 level 现算」
 * 「成就从战绩现算」是同一套论证。真要落地成场景与持久化需要新协议，
 * 见 DEFERRED.md。
 */

/** 建筑 / 家具 / 装饰的 id。产出物复用既有 ItemId，不新增物品枚举 */
export type HomesteadBuildingId =
  | 'zhuzhai'      // 主宅
  | 'liangtian'    // 良田（种植 · 土）
  | 'guoyuan'      // 果园（种植 · 木）
  | 'changshe'     // 畜栏（养殖 · 土）
  | 'shechi'       // 蛇池（养殖 · 水）
  | 'cangku'       // 仓库（金）
  | 'zhusi'        // 织室（火）
  | 'keshe'        // 客舍（木，迎接来访）
  | 'shiliu'       // 石榴树（装饰 · 木）
  | 'denglong'     // 灯笼（装饰 · 火）
  | 'jingshi'      // 景石（装饰 · 土）
  | 'shuijing'     // 水景（装饰 · 水）

export type HomesteadCategory =
  | 'residence' | 'farm' | 'husbandry' | 'workshop' | 'storage' | 'decor'

/** 五行。只用于风水相邻规则，不进协议 */
export type WuXing = 'jin' | 'mu' | 'shui' | 'huo' | 'tu'

export interface BuildingDef {
  id: HomesteadBuildingId
  name: string
  category: HomesteadCategory
  /** 占几列网格 */
  w: number
  /** 占几行网格 */
  h: number
  /** 解锁所需家园等级 */
  level: number
  /** 建造花费五铢（demo 自创） */
  cost: number
  element: WuXing
  /** 产出：每周期产量（仅产出建筑有） */
  yield?: number
  /** 产出：周期秒数（仅产出建筑有） */
  cycleS?: number
  /** 产出：物品 id，复用既有背包物品（仅产出建筑有） */
  item?: ItemId
  /** 装饰分（仅装饰有） */
  charm?: number
}

/** 摆在地块上的一栋建筑。等级从 1 起，可升级到 HOMESTEAD_MAX_BUILDING_LEVEL */
export interface PlacedBuilding {
  id: HomesteadBuildingId
  /** 左上角所在列 */
  gx: number
  /** 左上角所在行 */
  gy: number
  level: number
}

/** 一份家园布局。家园等级由建筑派生，扩建次数是唯一的「外部状态」 */
export interface HomesteadLayout {
  buildings: PlacedBuilding[]
  expansions: number
}
