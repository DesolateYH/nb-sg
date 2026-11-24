/**
 * 九域定义 —— 把「巴郡东郊」之外的八方域放进一张 3×3 格栅，作为大世界扩展的
 * 数据地基。旧的四带（bamboo/creek/ruins/scree）原样保留为「中州·巴郡」，
 * 这里只定义**域**这一层：每个域是一块 9600² 的独立地图，内部仍用四环带作难度带。
 *
 * 格栅（行号 row 自北向南、列号 col 自西向东），与 WORLD_DESIGN 的九宫格一致：
 *   北漠 | 天穹 | 东莱
 *   西陲 | 中州 | 东海
 *   火山 | 幽墟 | 南疆
 *
 * ⚠ 九域的名字、地貌、势力、物产与风物全部是 demo 自创（官方只给了「巴郡东郊」
 * 总名），但**格栅位置与邻接**是结构性的：后续关隘图 / 跨域旅行 / 图志都认这里的
 * id 与 row/col，不在各自模块里另抄一份坐标。全部纯数据派生，不进协议、不进存档。
 */
import { MAP_H, MAP_W } from '../constants'
import { ringAt } from '../map'
import { REGIONS, type RegionId } from './regions'

export type ProvinceId =
  | 'beimo'      // 北漠
  | 'tianqiong'  // 天穹
  | 'donglai'    // 东莱
  | 'xichui'     // 西陲
  | 'zhongzhou'  // 中州
  | 'donghai'    // 东海
  | 'huoshan'    // 火山
  | 'youxu'      // 幽墟
  | 'nanjiang'   // 南疆

export interface Province {
  id: ProvinceId
  /** 展示名 */
  name: string
  /** 格栅行号 0..2，自北向南 */
  row: number
  /** 格栅列号 0..2，自西向东 */
  col: number
  /** 地貌 */
  biome: string
  /** 盘踞势力（demo 自创） */
  faction: string
  /** 物产（demo 自创），供商队 / 图志引用 */
  products: readonly string[]
  /** 推荐等级带下界 */
  levelMin: number
  /** 推荐等级带上界 */
  levelMax: number
  /** 一句话风物 */
  blurb: string
}

/** 九域，按 row-major 排列：下标 = row * 3 + col。顺序即格栅顺序。 */
export const PROVINCES: readonly Province[] = [
  { id: 'beimo', name: '北漠', row: 0, col: 0, biome: '寒漠', faction: '朔风部',
    products: ['雪盐', '寒铁', '狐裘'], levelMin: 20, levelMax: 30,
    blurb: '风卷白沙，昼夜皆寒，朔风部的游骑在沙丘间出没。' },
  { id: 'tianqiong', name: '天穹', row: 0, col: 1, biome: '天空', faction: '浮空仙宗',
    products: ['云母', '星砂', '浮木'], levelMin: 10, levelMax: 20,
    blurb: '浮岛悬于云海，天桥断裂处只有气流可渡。' },
  { id: 'donglai', name: '东莱', row: 0, col: 2, biome: '海屿', faction: '海市盟',
    products: ['珍珠', '海盐', '珊瑚'], levelMin: 20, levelMax: 30,
    blurb: '群岛棋布，潮落时礁石相连，海市盟的舟楫往来其间。' },
  { id: 'xichui', name: '西陲', row: 1, col: 0, biome: '荒陲', faction: '镇西军',
    products: ['良马', '皮货', '硝石'], levelMin: 10, levelMax: 20,
    blurb: '关山连绵，镇西军扼守要道，商旅须过验牒。' },
  { id: 'zhongzhou', name: '中州', row: 1, col: 1, biome: '平原', faction: '朝廷',
    products: ['五谷', '丝绸', '瓷器'], levelMin: 1, levelMax: 10,
    blurb: '沃野千里，帝都所在，也是旧地图「巴郡东郊」的所在。' },
  { id: 'donghai', name: '东海', row: 1, col: 2, biome: '沧溟', faction: '龙宫',
    products: ['鲛绡', '海月', '蓝玉'], levelMin: 10, levelMax: 20,
    blurb: '汪洋无际，港口林立，渡轮随潮汐往来。' },
  { id: 'huoshan', name: '火山', row: 2, col: 0, biome: '熔岩', faction: '熔火教',
    products: ['硫磺', '赤晶', '火纹钢'], levelMin: 20, levelMax: 30,
    blurb: '山脊喷薄，熔流成河，熔火教在火口祭祀。' },
  { id: 'youxu', name: '幽墟', row: 2, col: 1, biome: '幽墟', faction: '幽墟司',
    products: ['幽魂石', '冥槐木', '忘川水'], levelMin: 10, levelMax: 20,
    blurb: '幽墟层层封印，腐蚀蔓延，归返之门只在子时开启。' },
  { id: 'nanjiang', name: '南疆', row: 2, col: 2, biome: '雨林', faction: '百蛊寨',
    products: ['蛊虫', '南香', '雀羽'], levelMin: 20, levelMax: 30,
    blurb: '瘴林密布，百蛊寨据寨自守，毒雾随节令涨落。' },
] as const

const BY_ID: Record<string, Province> = Object.fromEntries(
  PROVINCES.map((p) => [p.id, p]),
)

/**
 * 按 id 查域。id 是不受信任的输入（存档 / 消息 / UI 参数），先收窄再查自己的键：
 * BY_ID 是 Object.fromEntries 造出的普通对象，`__proto__` / `constructor` /
 * `toString` 之类会沿原型链命中 Object.prototype 或内置函数，`?? null` 只挡
 * null/undefined、挡不住这些 —— 不拦的话一个假 id 会被当成真域，下游读
 * p.products / p.row 全是 undefined。
 */
export function provinceOf(id: string): Province | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(BY_ID, id)) return null
  return BY_ID[id] ?? null
}

/**
 * 按 3×3 格栅坐标查域。row/col 必须是 0..2 的整数：非整数坐标虽然可能让
 * row*3+col 恰好落在某个整数下标上（如 0.5,0.5 -> 2 命中东莱），但格栅里
 * 并不存在这个格子；字符串坐标靠 JS 隐式转换也会命中（'1'*3 -> 3）。两者
 * 都按无效输入返回 null，和 provinceOf 的守门口径一致。
 */
export function provinceAtGrid(row: number, col: number): Province | null {
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null
  if (row < 0 || row > 2 || col < 0 || col > 2) return null
  return PROVINCES[row * 3 + col] ?? null
}

/**
 * 推荐等级带。等级只从表里现算，不另存：改一域的等级带只动一处。
 * 未知 id / 原型链键 / 非字符串先被 provinceOf 挡掉，返回 null —— 不产出一个
 * min/max 都是 undefined 的假等级带让 UI 去画经验条。
 */
export function provinceLevelRange(
  id: string,
): { min: number; max: number; text: string } | null {
  const p = provinceOf(id)
  if (!p) return null
  return { min: p.levelMin, max: p.levelMax, text: `Lv.${p.levelMin}~${p.levelMax}` }
}

export interface ProvinceNeighbors {
  north: ProvinceId | null
  south: ProvinceId | null
  west: ProvinceId | null
  east: ProvinceId | null
}

/**
 * 四邻（上下左右，格栅边界方向为 null）。邻接由 row/col 现算，不再抄一张邻接表 ——
 * 九宫格挪动一域的位置时，邻接、关隘图与跨域旅行自动跟着变。
 * 越界方向经 provinceAtGrid 的守门自然返回 null；未知 id 直接 null。
 */
export function provinceNeighbors(id: string): ProvinceNeighbors | null {
  const p = provinceOf(id)
  if (!p) return null
  return {
    north: provinceAtGrid(p.row - 1, p.col)?.id ?? null,
    south: provinceAtGrid(p.row + 1, p.col)?.id ?? null,
    west: provinceAtGrid(p.row, p.col - 1)?.id ?? null,
    east: provinceAtGrid(p.row, p.col + 1)?.id ?? null,
  }
}

// ---------- 全域坐标 ↔ 域内坐标 ----------

/** 一域边长直接复用旧图边长：旧地图整体成为中州域，不另立一个尺寸常量。 */
export const PROVINCE_SIZE = MAP_W
/** 全域边长 = 3 × 一域边长（28800），九宫格铺满 */
export const GREATER_W = 3 * MAP_W
export const GREATER_H = 3 * MAP_H
/** 全域中心 = 中州域中心 = (14400,14400) */
export const WORLD_CENTER = { x: GREATER_W / 2, y: GREATER_H / 2 } as const

function inWorld(x: number, y: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y)
    && x >= 0 && y >= 0 && x < GREATER_W && y < GREATER_H
}

function inProvince(x: number, y: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y)
    && x >= 0 && y >= 0 && x < PROVINCE_SIZE && y < PROVINCE_SIZE
}

/**
 * 全域坐标落在哪一域。行自北向南（y 越大越南）、列自西向东（x 越大越东），
 * 与 provinceAtGrid 的 row/col 同一口径。非有限 / 全域外坐标返回 null。
 */
export function provinceAt(x: number, y: number): Province | null {
  if (!inWorld(x, y)) return null
  return provinceAtGrid(
    Math.floor(y / PROVINCE_SIZE),
    Math.floor(x / PROVINCE_SIZE),
  )
}

/** 全域坐标在所属域内的局部坐标（0..PROVINCE_SIZE）。接口同上守门。 */
export function provinceLocal(x: number, y: number): { x: number; y: number } | null {
  if (!inWorld(x, y)) return null
  return { x: x % PROVINCE_SIZE, y: y % PROVINCE_SIZE }
}

/** 域内坐标 → 全域坐标。未知域 / 非有限 / 越界 local 返回 null，不拼出半个坐标。 */
export function worldPosOf(
  id: string, localX: number, localY: number,
): { x: number; y: number } | null {
  const p = provinceOf(id)
  if (!p || !inProvince(localX, localY)) return null
  return {
    x: p.col * PROVINCE_SIZE + localX,
    y: p.row * PROVINCE_SIZE + localY,
  }
}

// ---------- 与既有四带数据的集成 ----------

/**
 * 每域内部仍用旧图那套四带（竹林/溪谷/古迹/乱石岗）作难度带，直接引用
 * REGIONS 的 id 顺序，不在各省再抄一份。未知 id 返回空数组。
 */
export function provinceBands(id: string): readonly RegionId[] {
  return provinceOf(id) ? REGIONS.map((r) => r.id) : []
}

/**
 * 域内坐标继续由既有的 ringAt 归带 —— 「看着是哪一带」与旧地图完全同源。
 * 结果同时带上 provinceId，跨越关隘后 UI 不必再猜归属；坏输入返回 null。
 */
export function provinceBandAt(
  id: string, localX: number, localY: number,
): { provinceId: ProvinceId; band: RegionId } | null {
  const p = provinceOf(id)
  if (!p || !inProvince(localX, localY)) return null
  return { provinceId: p.id, band: ringAt(localX, localY) }
}

// ---------- 派生 / 呈现 ----------

/** 列表行文案：地名 + 推荐等级带。等级从 provinceLevelRange 派生，不抄数字。 */
export function provinceLabel(id: string): string {
  const lv = provinceLevelRange(id)
  if (!lv) return ''
  const p = provinceOf(id)!
  return `${p.name} · ${lv.text}`
}

/** 物产一行：按表顺序用顿号串起，坏 id 返回空串。 */
export function provinceProductsText(id: string): string {
  const p = provinceOf(id)
  return p ? p.products.join('、') : ''
}

/** 地貌色板（demo 自创，与地面色系一致即可）。按 biome 查，坏 id 回退灰。 */
const BIOME_PALETTE: Record<string, number> = {
  寒漠: 0xb8c8d8,
  天空: 0x9ec9e8,
  海屿: 0x4aa3a2,
  荒陲: 0x9a8b6a,
  平原: 0x6ba35a,
  沧溟: 0x2f6f9e,
  熔岩: 0xb5492f,
  幽墟: 0x5b4b7a,
  雨林: 0x2f7d4f,
}

export function provinceBiomeColor(id: string): number {
  const p = provinceOf(id)
  if (!p) return 0x888888
  return BIOME_PALETTE[p.biome] ?? 0x888888
}

/** 全域地图图例行：id + 名字 + 地貌 + 色值 + 等级文案，全部现算。 */
export function provinceLegendRows(): Array<{
  id: ProvinceId
  name: string
  biome: string
  fill: number
  levelText: string
}> {
  return PROVINCES.map((p) => ({
    id: p.id,
    name: p.name,
    biome: p.biome,
    fill: provinceBiomeColor(p.id),
    levelText: `Lv.${p.levelMin}~${p.levelMax}`,
  }))
}

/** 图志 readable 摘要：一行列尽九域。纯派生，改 PROVINCES 一处即改文。 */
export function provinceSummaryText(): string {
  const parts = PROVINCES.map((p) => `${p.name}（${p.biome} · ${provinceLabel(p.id)}）`)
  return `九域图志：${parts.join('；')}。`
}

// ---------- 不变量审计 ----------

export interface ProvinceAudit {
  ok: boolean
  count: number
  mismatch: string[]
}

/**
 * 九域表的一致性自检：数量、id 唯一、九宫格无重无漏、字段非空、等级带合法、
 * 地貌都有色板。传自定义表进去可用来验证「改坏了会不会被点名」，默认审 PROVINCES。
 * 报表按表顺序逐条追加，确定性可比；不改任何状态，也不进协议/存档。
 */
export function provinceAudit(list: readonly Province[] = PROVINCES): ProvinceAudit {
  const mismatch: string[] = []
  const ids = new Set<string>()
  const cells = new Set<string>()

  for (const p of list) {
    if (!p || typeof p !== 'object') {
      mismatch.push('entry: not an object')
      continue
    }
    if (typeof p.id !== 'string' || p.id.length === 0) mismatch.push('id: empty')
    if (ids.has(p.id)) mismatch.push(`duplicate: ${p.id}`)
    ids.add(p.id)

    if (typeof p.name !== 'string' || p.name.length === 0) mismatch.push(`name: ${p.id}`)
    if (typeof p.biome !== 'string' || p.biome.length === 0) mismatch.push(`biome: ${p.id}`)
    if (typeof p.faction !== 'string' || p.faction.length === 0) mismatch.push(`faction: ${p.id}`)
    if (typeof p.blurb !== 'string' || p.blurb.length === 0) mismatch.push(`blurb: ${p.id}`)
    if (!Array.isArray(p.products) || p.products.length === 0
      || p.products.some((s) => typeof s !== 'string' || s.length === 0)) {
      mismatch.push(`products: ${p.id}`)
    }
    if (!Number.isInteger(p.levelMin) || p.levelMin <= 0
      || !Number.isInteger(p.levelMax) || p.levelMax < p.levelMin) {
      mismatch.push(`level: ${p.id} ${p.levelMin}~${p.levelMax}`)
    }
    if (!Object.prototype.hasOwnProperty.call(BIOME_PALETTE, p.biome)) {
      mismatch.push(`palette: ${p.id}/${p.biome}`)
    }

    if (!Number.isInteger(p.row) || !Number.isInteger(p.col)
      || p.row < 0 || p.row > 2 || p.col < 0 || p.col > 2) {
      mismatch.push(`grid: ${p.id} ${p.row},${p.col}`)
    } else {
      const cell = `${p.row},${p.col}`
      if (cells.has(cell)) mismatch.push(`grid: duplicate cell ${cell}`)
      cells.add(cell)
    }
  }

  if (list.length !== 9) mismatch.push(`count: ${list.length} != 9`)
  if (ids.size !== 9) mismatch.push(`ids: ${ids.size} != 9`)
  if (cells.size !== 9) mismatch.push(`grid: ${cells.size} cells != 9`)

  return { ok: mismatch.length === 0, count: list.length, mismatch }
}
