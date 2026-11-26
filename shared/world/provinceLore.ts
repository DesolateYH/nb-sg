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

const HEX = /^#[0-9a-f]{6}$/
const validHex = (v: unknown): v is string => typeof v === 'string' && HEX.test(v)

/** 外部行的字段可能是抛错 getter，读一次就吞掉异常，按坏值处理，审计不中断。 */
const read = (obj: unknown, key: string): unknown => {
  try {
    return obj == null ? undefined : (obj as Record<string, unknown>)[key]
  } catch {
    return undefined
  }
}
/** 绝不对任意对象做 String()：Object.create(null) / 抛错 toString 会再次抛异常。 */
const label = (v: unknown): string => {
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v)
  return '<坏 id>'
}

/**
 * 不变量审计：校验一组域志行与 REGIONS 一一对应、文案非空、旗色合法且主色互异。
 * 入参是外部可注入的候选行（坏数据也能喂进来），返回可读的问题清单，健康时为空。
 * 逐字段安全读取：坏 getter / 坏下标只当坏值，不抛错、不依赖 DOM，纯数据，
 * 可在启动自检或图志汇总处直接调用。
 */
export function auditProvinceRows(rows: readonly ProvinceLore[]): string[] {
  const problems: string[] = []
  let isArray: boolean
  try {
    isArray = Array.isArray(rows)
  } catch {
    return ['域志行不是数组']
  }
  if (!isArray) return ['域志行不是数组']
  const expected = REGIONS.map((r) => r.id)
  let count: number
  try {
    count = rows.length
  } catch {
    return ['域志行无法读取长度']
  }
  // 恶意 Proxy 可把 length 报成 Infinity 让下面循环永不结束；先夹到安全上界
  if (!Number.isSafeInteger(count) || count < 0 || count > 10000) {
    return ['域志行数异常']
  }
  if (count !== expected.length) {
    problems.push(`域志行数应为 ${expected.length}，实际 ${count}`)
  }
  const rowAt = (i: number): unknown => {
    try {
      return rows[i]
    } catch {
      return undefined
    }
  }
  const ids: unknown[] = []
  for (let i = 0; i < count; i++) ids.push(read(rowAt(i), 'id'))
  for (const id of expected) {
    const n = ids.filter((x) => x === id).length
    if (n === 0) problems.push(`域志缺带：${id}`)
    else if (n > 1) problems.push(`域志重复带：${id}`)
  }
  for (const id of ids) {
    if (!expected.includes(id as RegionId)) problems.push(`域志多余带：${label(id)}`)
  }
  const primaries: unknown[] = []
  for (let i = 0; i < count; i++) {
    const r = rowAt(i)
    if (r === null || typeof r !== 'object') {
      problems.push(`第 ${i} 行不是对象`)
      continue
    }
    const name = label(read(r, 'id'))
    const myth = read(r, 'myth')
    const dialect = read(r, 'dialect')
    if (typeof myth !== 'string' || myth.trim() === '') problems.push(`${name} 神话为空`)
    if (typeof dialect !== 'string' || dialect.trim() === '') problems.push(`${name} 方言为空`)
    const flag = read(r, 'flag')
    if (flag === null || typeof flag !== 'object') {
      problems.push(`${name} 旗色缺失`)
      continue
    }
    const primary = read(flag, 'primary')
    const accent = read(flag, 'accent')
    if (!validHex(primary)) problems.push(`${name} 主旗色非法`)
    if (!validHex(accent)) problems.push(`${name} 辅旗色非法`)
    primaries.push(primary)
  }
  const hexPrimaries = primaries.filter(validHex)
  if (new Set(hexPrimaries).size !== hexPrimaries.length) problems.push('主旗色有重复')
  return problems
}

/**
 * 审计内部 LORE 表：行级不变量 + LORE 的键必须与 REGIONS 一一对应（无多余键）。
 * 当前数据下返回空数组；表被改坏时给出可读清单，供启动自检 / W20 图志汇总复用。
 */
export function auditProvinceLore(): string[] {
  const problems = auditProvinceRows(allProvinceLore())
  for (const id of Object.keys(LORE)) {
    if (!regionOf(id)) problems.push(`域志表多余键：${id}`)
  }
  return problems
}
