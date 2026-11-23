/**
 * 首次乘车 —— 第一次踏勘到某座驿站时的一句专属话，第二次起不再出现。
 *
 * 为什么要做：踏勘是「走到即算」，但到达那一下除了碑上的字没有别的反馈。首到台词
 * 把「第一次来」变成一个可感知的时刻——每座驿站有一句只属于第一次的话。判据只用
 * 已有的 visited 列表，不进协议、不进存档；名字从 WAYSTATIONS 现取。
 *
 * ⚠ 全部首到台词是 demo 自创（官方无驿站首到叙事）。
 */
import { WAYSTATIONS } from '../waystation'

const LINES: Record<string, string> = {
  cun: '回到谷口了。两间茅屋，一盏灯，货郎的摊子还在。',
  xigu1: '溪谷西北驿。水声比村里响，滩上的卵石白得晃眼。',
  xigu2: '溪谷东北驿。芦苇没膝，风一过全是水的味道。',
  xigu3: '溪谷东南驿。浅滩就在附近，鞋子已经湿了。',
  xigu4: '溪谷西驿。水声终年不断，听久了反而安静。',
  guji1: '古迹西北驿。断墙之外，风比里面冷。',
  guji2: '古迹东北驿。半边的汉阙指着谷外，像在等人。',
  guji3: '古迹南驿。碑林里最高那块，是给人认路用的。',
  guji4: '古迹西驿。再往外就是乱石岗，影子已经压过来了。',
}

const REAL = new Set<string>(WAYSTATIONS.map((w) => w.id))
const isStation = (id: unknown): id is string => typeof id === 'string' && REAL.has(id)

export function firstRideLine(id: unknown): string {
  if (!isStation(id)) return ''
  return LINES[id] ?? ''
}

export function firstRideSeen(id: unknown, visited: unknown): boolean {
  if (!isStation(id)) return false
  if (!Array.isArray(visited)) return false
  return visited.some((v) => typeof v === 'string' && v === id)
}

export function firstRideNote(id: unknown, visited: unknown): string {
  if (firstRideSeen(id, visited)) return ''
  return firstRideLine(id)
}
