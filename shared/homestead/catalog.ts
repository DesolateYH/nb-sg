import type {
  BuildingDef,
  HomesteadBuildingId,
  HomesteadCategory,
} from './types'

/**
 * 家园目录 —— 地块常量 + 建筑/家具/装饰的静态表与查表函数。
 *
 * 全部数值 **demo 自创**：QQ三国 家居系统的具体造价、产量、周期从未公开，
 * 二手知识库（docs/kb-qqsg/）只讲系统形态、不作数值出处。取量级的原则：
 * 一栋普通建筑 ≈ 打十几只怪的钱；一座产出建筑一趟回来够采一次野外材料的量。
 *
 * 产出物**复用既有 ItemId**（采集物与材料），所以家园产出能直接进背包，
 * 不用新增物品枚举、也不用动货郎收购表 —— 这是「复用现有背包通道」那条
 * tier 约束的落点。
 */

/** 地块 12×12 网格。再大就没有「摆哪儿」的选择了，再小放不下 3×3 的主宅 */
export const HOMESTEAD_PLOT_W = 12
export const HOMESTEAD_PLOT_H = 12

/** 家园等级上限。9 级对应 9 座驿站的量级，纯对齐，没有官方依据 */
export const HOMESTEAD_MAX_LEVEL = 9

/** 单栋建筑等级上限 */
export const HOMESTEAD_MAX_BUILDING_LEVEL = 3

/**
 * 12 项。四类功能建筑 + 四类产出建筑 + 四类装饰。
 *
 * 产出的四样东西都是野外能采/能掉的：家园不是「另一条经济」，而是把
 * 跑一趟的风险换成一块地里的稳定产出，量级刻意压在野外采集之下。
 */
export const BUILDING_DEFS: readonly BuildingDef[] = [
  // ── 功能建筑 ────────────────────────────────────────────
  { id: 'zhuzhai', name: '主宅', category: 'residence', w: 3, h: 3, level: 1, cost: 200, element: 'tu' },
  { id: 'cangku', name: '仓库', category: 'storage', w: 2, h: 2, level: 2, cost: 160, element: 'jin' },
  { id: 'keshe', name: '客舍', category: 'residence', w: 2, h: 2, level: 4, cost: 180, element: 'mu' },
  { id: 'zhusi', name: '织室', category: 'workshop', w: 2, h: 2, level: 3, cost: 220, element: 'huo' },
  // ── 产出建筑（种植 / 养殖）────────────────────────────────
  { id: 'liangtian', name: '良田', category: 'farm', w: 2, h: 2, level: 1, cost: 120, element: 'tu', item: 'zhusun', yield: 2, cycleS: 60 },
  { id: 'guoyuan', name: '果园', category: 'farm', w: 2, h: 2, level: 2, cost: 150, element: 'mu', item: 'lugen', yield: 2, cycleS: 75 },
  { id: 'changshe', name: '畜栏', category: 'husbandry', w: 2, h: 2, level: 2, cost: 170, element: 'tu', item: 'dongwupi', yield: 1, cycleS: 90 },
  // 蛇池产青蛇胆：复用既有 ItemId 的简化设定（demo 自创），不新增物品枚举
  { id: 'shechi', name: '蛇池', category: 'husbandry', w: 2, h: 2, level: 3, cost: 190, element: 'shui', item: 'qingshedan', yield: 1, cycleS: 80 },
  // ── 家具 / 装饰 ──────────────────────────────────────────
  { id: 'shiliu', name: '石榴树', category: 'decor', w: 1, h: 1, level: 1, cost: 40, element: 'mu', charm: 3 },
  { id: 'denglong', name: '灯笼', category: 'decor', w: 1, h: 1, level: 1, cost: 30, element: 'huo', charm: 2 },
  { id: 'jingshi', name: '景石', category: 'decor', w: 1, h: 1, level: 2, cost: 50, element: 'tu', charm: 3 },
  { id: 'shuijing', name: '水景', category: 'decor', w: 2, h: 1, level: 3, cost: 90, element: 'shui', charm: 5 },
]

/** id → 定义。用 Map 而不是对象字面量，天然挡住 `__proto__` / `toString` */
const BY_ID = new Map<HomesteadBuildingId, BuildingDef>(
  BUILDING_DEFS.map((d) => [d.id, d]),
)

const PRODUCER_CATS = new Set<HomesteadCategory>(['farm', 'husbandry'])

/** id 是不受信任的输入，先收窄再查表 */
export function isBuildingId(v: unknown): v is HomesteadBuildingId {
  return typeof v === 'string' && BY_ID.has(v as HomesteadBuildingId)
}

export function buildingDef(id: unknown): BuildingDef | null {
  return isBuildingId(id) ? BY_ID.get(id)! : null
}

/** 是不是产出建筑。以目录里的类别为准，不按 item 是否存在猜 */
export function isProducer(id: HomesteadBuildingId): boolean {
  const d = buildingDef(id)
  return !!d && PRODUCER_CATS.has(d.category)
}

/** 是不是家具/装饰 */
export function isDecor(id: HomesteadBuildingId): boolean {
  const d = buildingDef(id)
  return !!d && d.category === 'decor'
}

/** 取某一类别的全部条目。未知类别返回空数组 */
export function buildingsOfCategory(cat: unknown): BuildingDef[] {
  return typeof cat === 'string'
    ? BUILDING_DEFS.filter((d) => d.category === cat)
    : []
}
