/**
 * 域志 —— 四带的神话、方言与旗色。
 *
 * 名字与 id 直接取 REGIONS（与地图判定同源），风物/方言/旗色为 demo 自创
 * （官方只有「巴郡东郊」一个地名，没有这套分区传说）。全部只读纯数据，
 * 不进协议、不进存档；返回值均为副本，调用方改不动内部表。
 */
import { REGIONS, regionAt, regionOf, type RegionId } from './regions'
import { regionDiscovery } from './explore'

export interface ProvinceFlag {
  primary: string
  accent: string
}

export interface ProvinceLore {
  id: RegionId
  name: string
  myth: string
  dialect: string
  flag: ProvinceFlag
}

const LORE: Record<RegionId, Omit<ProvinceLore, 'id' | 'name'>> = {
  bamboo: {
    myth: '竹海深处住着一位以叶为笛的仙人，风过成曲，蛇猕猴皆静听。',
    dialect: '「莫慌，前头有竹。」',
    flag: { primary: '#3e8e41', accent: '#d8f0c0' },
  },
  creek: {
    myth: '潏水湾的浅滩下压着一条睡蛟，涨水时它翻身，浪头就漫过芦苇。',
    dialect: '「水响得凶，绕着走。」',
    flag: { primary: '#2f7f9e', accent: '#c8ecf5' },
  },
  ruins: {
    myth: '旧垣墟的汉阙是前人留下的界碑，碑文漫漶处藏着一条通往旧都的路。',
    dialect: '「碑别乱摸，手会发凉。」',
    flag: { primary: '#8c6d3f', accent: '#e8d6a8' },
  },
  scree: {
    myth: '崩石原的赤铁矿是山神凝血，守关精英世代替他看着这片红土。',
    dialect: '「石头咬人，绕大点。」',
    flag: { primary: '#9c3c2f', accent: '#f0cfc8' },
  },
}

const own = (id: unknown): id is RegionId =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(LORE, id)

/** 全部四带的域志副本，顺序与 REGIONS 一致。 */
export function allProvinceLore(): ProvinceLore[] {
  return REGIONS.map((r) => ({
    id: r.id,
    name: r.name,
    myth: LORE[r.id].myth,
    dialect: LORE[r.id].dialect,
    flag: { ...LORE[r.id].flag },
  }))
}

/** 单项查询：名字走 regionOf，风物走自有键查表；坏 id 给空。 */
export function provinceLabel(id: unknown): string {
  return regionOf(id as string)?.name ?? ''
}

export function provinceMyth(id: unknown): string {
  return own(id) ? LORE[id].myth : ''
}

export function provinceDialect(id: unknown): string {
  return own(id) ? LORE[id].dialect : ''
}

export function provinceFlag(id: unknown): ProvinceFlag | null {
  return own(id) ? { ...LORE[id].flag } : null
}

/** 世界坐标落在哪带就取哪带域志；regionAt 负责几何与守门，坏坐标给 null。 */
export function provinceLoreAt(x: number, y: number): ProvinceLore | null {
  const region = regionAt(x, y)
  if (!region) return null
  return {
    id: region.id,
    name: region.name,
    myth: LORE[region.id].myth,
    dialect: LORE[region.id].dialect,
    flag: { ...LORE[region.id].flag },
  }
}

/**
 * 域志横幅：首次给神话，重游给一句方言；坏 id 返回空串，
 * discovered 非布尔按重游（保守，不重复灌一大段神话）。
 */
export function provinceBanner(id: unknown, discovered: unknown): string {
  if (!own(id)) return ''
  const name = provinceLabel(id)
  if (discovered === false) return `${name} · 初至\n${LORE[id].myth}`
  return `${name} · 重游\n${LORE[id].dialect}`
}

export interface ProvinceAtlasRow extends ProvinceLore {
  discovered: boolean
}

/** 图志逐带行：域志 + 是否踏勘过，发现判据复用 regionDiscovery（与探索进度同源）。 */
export function provinceAtlasRows(visitedWaystations: readonly string[]): ProvinceAtlasRow[] {
  const discovered = regionDiscovery(visitedWaystations)
  return allProvinceLore().map((r) => ({
    ...r,
    flag: { ...r.flag },
    discovered: discovered[r.id] ?? false,
  }))
}

/** 逐带计数：id 列表是外部输入，只认真 id，原型链键与坏值忽略。 */
export function provinceTally(ids: readonly string[]): Record<RegionId, number> {
  const out = {} as Record<RegionId, number>
  for (const r of REGIONS) out[r.id] = 0
  if (!Array.isArray(ids)) return out
  for (const id of ids) if (own(id)) out[id]++
  return out
}
