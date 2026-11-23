/**
 * 地标 —— 四带上各有几处「认得出、说得出名字」的地方。
 *
 * 加它的理由：地图扩到 9600 之后，四带之间靠颜色与跨带播报区分，但路上没有任何
 * 「到某处了」的路标。MMO 的做法是给每个区域几处有名有姓的地标，玩家用它们报点、
 * 认路。这里做纯数据层：坐标由「带 + 方位角 + 带内比例」算出来，不手摆、不进协议、
 * 不参与碰撞（地面该长什么样仍由 shared/map 的障碍表决定）。
 *
 * 位置用 ringRadiusAt 推出来，所以地标必然落在它自称的带里 —— 地带边界是不规则的，
 * 手写的坐标十有八九会落错带，这里让几何自己保证。
 *
 * ⚠ 全部地名与说明是 demo 自创（官方只给了「巴郡东郊」这个总名）。
 */
import { ringAt, ringRadiusAt } from '../map'
import { CENTER_X, CENTER_Y, MAP_H, MAP_W, RING_INNER, RING_MID, RING_OUTER } from '../constants'
import type { RegionId } from './regions'

export interface Landmark {
  id: string
  name: string
  /** 所在带 */
  band: RegionId
  /** 方位角（度，以正东为 0，顺时针）。demo 自创 */
  angleDeg: number
  /** 带内比例 0..1（内边界 0、外边界 1）。demo 自创 */
  fraction: number
  note: string
}

export const LANDMARKS: readonly Landmark[] = [
  { id: 'lm-wangzhu', name: '望竹台', band: 'bamboo', angleDeg: 45, fraction: 0.65, note: '村东高处，可俯看整片竹海。' },
  { id: 'lm-sundong', name: '笋王洞', band: 'bamboo', angleDeg: 200, fraction: 0.5, note: '竹根下的幽洞，传说有百年老笋。' },
  { id: 'lm-tingxi', name: '听溪亭', band: 'creek', angleDeg: 120, fraction: 0.5, note: '溪湾上的木亭，水声终年不断。' },
  { id: 'lm-qiantan', name: '浅滩渡', band: 'creek', angleDeg: 300, fraction: 0.4, note: '溪水最浅处，涉水可过。' },
  { id: 'lm-duanque', name: '断阙门', band: 'ruins', angleDeg: 30, fraction: 0.5, note: '仅剩半边的汉阙，是古迹带的门面。' },
  { id: 'lm-canbei', name: '残碑林', band: 'ruins', angleDeg: 210, fraction: 0.6, note: '碑石成林，字已漫漶不可读。' },
  { id: 'lm-chitie', name: '赤铁崖', band: 'scree', angleDeg: 80, fraction: 0.4, note: '崖面泛赤，赤铁矿由此得名。' },
  { id: 'lm-luanshi', name: '乱石阵', band: 'scree', angleDeg: 250, fraction: 0.45, note: '巨石堆成迷阵，精英在此巡守。' },
] as const

const BY_ID = new Map<string, Landmark>(LANDMARKS.map((l) => [l.id, l]))

export function landmarkOf(id: string): Landmark | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 按带筛地标。未知带返回空数组 */
export function landmarksInBand(band: RegionId): Landmark[] {
  return LANDMARKS.filter((l) => l.band === band) as Landmark[]
}

/**
 * 离给定坐标最近的地标。maxDist 限定半径（负 / 0 视为 0 = 找不到）；
 * 省略时视为无限远。非有限坐标返回 null。
 */
export function nearestLandmark(
  x: number, y: number, maxDist = Infinity,
): Landmark | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  // maxDist 省略（Infinity）= 不限；有限值必须为正，否则找不到任何地标
  const limit = maxDist === Infinity ? Infinity : maxDist
  if (Number.isFinite(limit) && limit <= 0) return null
  if (!Number.isFinite(limit) && limit !== Infinity) return null // NaN 等坏值
  let best: Landmark | null = null
  let bestD = Infinity
  for (const l of LANDMARKS) {
    const p = landmarkPos(l)
    const dx = x - p.x
    const dy = y - p.y
    // 两条轴早退分别对应原来的 d>limit 与 d>=bestD 跳过条件：
    // 欧氏距离不小于任一轴绝对差，所以只可能跳过旧代码也会跳过的地标。
    const ax = Math.abs(dx)
    const ay = Math.abs(dy)
    if (ax > limit || ay > limit || ax >= bestD || ay >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d > limit || d >= bestD) continue
    bestD = d
    best = l
  }
  return best
}

/** 八方方位名，与项目里 bearingFromVillage 用的是同一套 DIRS 顺序 */
const DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']

/**
 * 从某点看某地标在哪个方向（八方 + 站在地标上=此处）。供导航提示用。
 * 未知地标 / 非有限坐标返回空串。
 */
export function landmarkBearing(id: string, x: number, y: number): string {
  if (typeof id !== 'string') return ''
  const l = landmarkOf(id)
  if (!l || !Number.isFinite(x) || !Number.isFinite(y)) return ''
  const p = landmarkPos(l)
  const dx = p.x - x
  const dy = p.y - y
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return ''
  if (Math.hypot(dx, dy) < 1) return '此处'
  // 世界 y 向下增大：atan2(dy,dx)=0 是东，顺时针到南(+π/2)。
  // DIRS 从「北」起按顺时针排，故 index = round(angle/(π/4)) + 2，取模 8。
  const a = Math.atan2(dy, dx)
  const idx = ((Math.round(a / (Math.PI / 4)) + 2) % 8 + 8) % 8
  return DIRS[idx]
}

/**
 * 地标几何审计：逐座检查坐标在图内、ringAt 判定与自称带一致，返回问题清单。
 * 供开发期断言「地标表没写错带/没漂出图」—— 数据一改就能发现。纯派生。
 */
export function auditLandmarks(): {
  ok: boolean
  checked: number
  problems: string[]
  positions: Record<string, { x: number; y: number }>
} {
  const problems: string[] = []
  const positions: Record<string, { x: number; y: number }> = {}
  for (const l of LANDMARKS) {
    const p = landmarkPos(l)
    positions[l.id] = p
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)
      || p.x < 0 || p.x > MAP_W || p.y < 0 || p.y > MAP_H) {
      problems.push(`${l.id}: 坐标出图 (${p.x},${p.y})`)
    }
    if (ringAt(p.x, p.y) !== l.band) {
      problems.push(`${l.id}: ringAt=${ringAt(p.x, p.y)} 但自称 ${l.band}`)
    }
  }
  return { ok: problems.length === 0, checked: LANDMARKS.length, problems, positions }
}

/** 某带在某方位、某带内比例处的半径。四带共用 ringRadiusAt，边界永不穿插 */
function bandRadiusAt(band: RegionId, angle: number, t: number): number {
  const inner = ringRadiusAt(RING_INNER, angle)
  const mid = ringRadiusAt(RING_MID, angle)
  const outer = ringRadiusAt(RING_OUTER, angle)
  const half = MAP_W / 2
  if (band === 'bamboo') return inner * t
  if (band === 'creek') return inner + (mid - inner) * t
  if (band === 'ruins') return mid + (outer - mid) * t
  return outer + (half - outer) * t
}

/** 算出地标的平面坐标。非法输入回退到中心村，绝不产出 NaN */
export function landmarkPos(l: Landmark): { x: number; y: number } {
  if (!l || !Number.isFinite(l.angleDeg) || !Number.isFinite(l.fraction)) {
    return { x: CENTER_X, y: CENTER_Y }
  }
  const a = (l.angleDeg * Math.PI) / 180
  // ringAt 的带边界是半开区间（d < boundary 才算本带），坐标量化又有浮点误差：
  // fraction 取 0 或 1 时半径正好压在边界，会被判到相邻带。把 0..1 内缩到
  // 0.02..0.98 的严格内区，端点也稳稳落在自称的带里。
  const t = 0.02 + 0.96 * Math.max(0, Math.min(1, l.fraction))
  const r = bandRadiusAt(l.band, a, t)
  return { x: CENTER_X + Math.cos(a) * r, y: CENTER_Y + Math.sin(a) * r }
}
