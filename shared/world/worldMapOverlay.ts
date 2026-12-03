/**
 * 九域大世界地图叠层 —— 全域多边形、缩放档、视口与坐标投影的**纯数据层**。
 *
 * 全屏地图现在只画旧「巴郡东郊」那一块 9600²（见 client/ui/worldMap*.ts）。
 * 九域大世界是 28800²，把九域、十二条关隘边界画进同一张图需要先有一层
 * 与画法无关的数据：每域一块四边形、几档缩放、当前视口、世界↔屏幕投影、
 * 以及「这一屏看得见哪几域 / 哪几道关隘」。本模块只做这些，不碰 Phaser、
 * 不进协议、不进存档；画法层照着这里的数去铺多边形与摆标签。
 *
 * ⚠ demo 自创：原作没有九域大地图，也没有自由缩放；所有名字/档位来自
 * 九域蓝图（WORLD_DESIGN.md）与 borderSegments.ts 的既有格栅，不另造坐标表。
 */
import {
  GREATER_H, GREATER_W, PROVINCE_SIZE, PROVINCES, WORLD_CENTER,
  borderSegments, gateLabel, localToWorld, provinceIndexAt, provinceKey,
  type BorderSegment, type Point, type ProvinceIndex,
} from './borderSegments'
import { LANDMARKS, landmarkPos } from './landmarks'
import { WAYSTATIONS } from '../waystation'

/** 全域里一块域的多边形（四角，顺时针）与它的格索引 */
export interface OverlayPolygon {
  /** 稳定的域键，如 r1c1 */
  id: string
  name: string
  col: number
  row: number
  corners: readonly Point[]
  center: Point
}

function buildPolygons(): OverlayPolygon[] {
  return PROVINCES.map((p) => {
    const { col, row } = p.index
    const x0 = col * PROVINCE_SIZE
    const y0 = row * PROVINCE_SIZE
    const x1 = x0 + PROVINCE_SIZE
    const y1 = y0 + PROVINCE_SIZE
    return Object.freeze({
      id: p.key,
      name: p.name,
      col,
      row,
      // 冻结要下沉到元素：只冻数组或只冻外层对象，调用方仍能改某个角点，
      // 下次审计/投影读到的就是被篡改过的共享常量。
      corners: Object.freeze([
        Object.freeze({ x: x0, y: y0 }), Object.freeze({ x: x1, y: y0 }),
        Object.freeze({ x: x1, y: y1 }), Object.freeze({ x: x0, y: y1 }),
      ]),
      center: Object.freeze({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }),
    })
  })
}

/** 九块域多边形（深冻结缓存，逐次调用同一批对象） */
const POLYGONS: readonly OverlayPolygon[] = Object.freeze(buildPolygons())
export function overlayPolygons(): readonly OverlayPolygon[] {
  return POLYGONS
}

const POLYGON_BY_ID = new Map(POLYGONS.map((p) => [p.id, p]))
/** 按域键查多边形；原型链键 / 非字符串 / 未知键返回 null */
export function polygonById(id: string): OverlayPolygon | null {
  if (typeof id !== 'string') return null
  return POLYGON_BY_ID.get(id) ?? null
}

/** 全域坐标落在哪一块域多边形；坏坐标 / 越界返回 null */
export function polygonAt(x: number, y: number): OverlayPolygon | null {
  const idx = provinceIndexAt(x, y)
  if (!idx) return null
  return polygonById(provinceKey(idx))
}

/** 一档缩放：level 越大看得越细，span 是视口边长（世界单位） */
export interface ZoomStep {
  level: number
  span: number
  /** 给图例看的中文名 */
  label: string
}

/**
 * 四档缩放：全图 → 两域 → 一域 → 半域（关隘级）。
 * 每档 span 都整除 PROVINCE_SIZE，视口边界与域/关隘坐标对齐，不会切在半路上。
 * 注意 PROVINCE_SIZE * GRID === GREATER_W，若拿它当第 1 档会和第 0 档同 span，
 * 那一档等于没用 —— auditOverlay 的 zoomsDecreasing 会直接把这种重复挡下来。
 */
const ZOOM_STEPS: readonly ZoomStep[] = [
  { level: 0, span: GREATER_W, label: '九域全图' },
  { level: 1, span: PROVINCE_SIZE * 2, label: '两域' },
  { level: 2, span: PROVINCE_SIZE, label: '一域' },
  { level: 3, span: PROVINCE_SIZE / 2, label: '关隘' },
] as const

export function zoomSteps(): readonly ZoomStep[] {
  return ZOOM_STEPS
}

/** 缩放档索引：只认 0..3 的整数，坏值退化到全图，越界夹到端点 */
export function zoomStepAt(level: number): ZoomStep {
  if (!Number.isFinite(level)) return ZOOM_STEPS[0]
  const i = Math.floor(level)
  if (i <= 0) return ZOOM_STEPS[0]
  if (i >= ZOOM_STEPS.length - 1) return ZOOM_STEPS[ZOOM_STEPS.length - 1]
  return ZOOM_STEPS[i]
}

/** 当前视口：世界坐标左上角 + 边长（正方形），与 client/ui/worldMapZoom 同一形状 */
export interface OverlayViewport {
  wx0: number
  wy0: number
  span: number
}

/** 按缩放档与焦点算视口。焦点非法落世界中心，视口永远夹在世界内 */
export function overlayViewport(level: number, focusX: number, focusY: number): OverlayViewport {
  const span = zoomStepAt(level).span
  const fx = Number.isFinite(focusX) ? focusX : WORLD_CENTER.x
  const fy = Number.isFinite(focusY) ? focusY : WORLD_CENTER.y
  return {
    wx0: Math.min(GREATER_W - span, Math.max(0, fx - span / 2)),
    wy0: Math.min(GREATER_H - span, Math.max(0, fy - span / 2)),
    span,
  }
}

/** 世界坐标 → 视口归一化坐标 [0,1]；视口外的点仍给出越界值，由调用方裁剪 */
export function worldToOverlay(x: number, y: number, vp: OverlayViewport): Point | null {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !vp
    || !Number.isFinite(vp.wx0) || !Number.isFinite(vp.wy0)
    || !Number.isFinite(vp.span) || vp.span <= 0) return null
  const px = (x - vp.wx0) / vp.span
  const py = (y - vp.wy0) / vp.span
  // 两个有限数相减/相除仍可能溢出或下溢出有限域（1e308 / 1e-308），
  // 结果非有限时整单丢弃，别把 Infinity 当成合法屏幕坐标送到画法层。
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null
  return { x: px, y: py }
}

/** 视口归一化坐标 → 世界坐标；坏输入或溢出结果返回 null */
export function overlayToWorld(nx: number, ny: number, vp: OverlayViewport): Point | null {
  if (!Number.isFinite(nx) || !Number.isFinite(ny) || !vp
    || !Number.isFinite(vp.wx0) || !Number.isFinite(vp.wy0)
    || !Number.isFinite(vp.span) || vp.span <= 0) return null
  const wx = vp.wx0 + nx * vp.span
  const wy = vp.wy0 + ny * vp.span
  // nx=1e308 × span=28800 会溢出成 Infinity；参数有限不代表结果有限。
  if (!Number.isFinite(wx) || !Number.isFinite(wy)) return null
  return { x: wx, y: wy }
}

/** 世界点是否落在视口内（右/下开区间，贴边不重复计入下一屏） */
export function inViewport(x: number, y: number, vp: OverlayViewport): boolean {
  const n = worldToOverlay(x, y, vp)
  return !!n && n.x >= 0 && n.x < 1 && n.y >= 0 && n.y < 1
}

/** 这一屏看得见的域（按边界与视口矩形相交判定，行优先顺序稳定） */
export function visiblePolygons(vp: OverlayViewport): readonly OverlayPolygon[] {
  if (!vp || !Number.isFinite(vp.span) || vp.span <= 0) return []
  const x1 = vp.wx0 + vp.span
  const y1 = vp.wy0 + vp.span
  return POLYGONS.filter((p) => {
    const [tl, , br] = p.corners as [Point, Point, Point, Point]
    return tl.x < x1 && br.x > vp.wx0 && tl.y < y1 && br.y > vp.wy0
  })
}

/** 这一屏看得见的关隘锚点（取自 borderSegments 的 12 条线段） */
export function visibleGates(vp: OverlayViewport): readonly BorderSegment[] {
  if (!vp || !Number.isFinite(vp.span) || vp.span <= 0) return []
  return borderSegments().filter((s) => inViewport(s.gate.x, s.gate.y, vp))
}

/** 世界中心那一档视口，供「回到全图」按钮与初始化复用 */
export function homeViewport(): OverlayViewport {
  return overlayViewport(0, WORLD_CENTER.x, WORLD_CENTER.y)
}

/** 旧「巴郡东郊」那一域就是中州（格栅 r1c1），旧坐标即它的域内局部坐标 */
const ZHONGZHOU: ProvinceIndex = { col: 1, row: 1 }

/** 旧图坐标 → 全域坐标；坏输入返回 null（复用 borderSegments 的域内换算守门） */
export function oldToWorld(x: number, y: number): Point | null {
  return localToWorld(ZHONGZHOU, x, y)
}

/** 叠层上一个可标注的图元。id/名字来自既有表，不另造一套 */
export interface OverlayMarker {
  id: string
  name: string
  kind: 'landmark' | 'waystation' | 'gate'
  x: number
  y: number
}

function buildMarkers(): OverlayMarker[] {
  const out: OverlayMarker[] = []
  for (const l of LANDMARKS) {
    const p = landmarkPos(l)
    const w = oldToWorld(p.x, p.y)
    if (w) out.push({ id: l.id, name: l.name, kind: 'landmark', x: w.x, y: w.y })
  }
  for (const s of WAYSTATIONS) {
    const w = oldToWorld(s.x, s.y)
    if (w) out.push({ id: s.id, name: s.name, kind: 'waystation', x: w.x, y: w.y })
  }
  for (const s of borderSegments()) {
    out.push({ id: s.id, name: gateLabel(s), kind: 'gate', x: s.gate.x, y: s.gate.y })
  }
  return out
}

/** 全部既有图元（地标 + 驿站 + 关隘）在全域的坐标，行优先顺序稳定 */
const MARKERS: readonly OverlayMarker[] = buildMarkers()

/** 当前视口内可见的图元。坐标全来自既有表，视口外的一律裁掉 */
export function overlayMarkers(vp: OverlayViewport): readonly OverlayMarker[] {
  if (!vp || !Number.isFinite(vp.span) || vp.span <= 0) return []
  return MARKERS.filter((m) => inViewport(m.x, m.y, vp))
}

/** 比例尺：挑一条不超过 120px 的整档世界距离，给画法层直接画线段与文字 */
export interface ScaleBar {
  world: number
  px: number
  text: string
}

/** 整档距离，避免比例尺标出「1371 单位」这种读不出来的数 */
const SCALE_TICKS = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000] as const
const SCALE_MAX_PX = 120

export function scaleBar(vp: OverlayViewport, viewW: number): ScaleBar | null {
  if (!vp || !Number.isFinite(vp.span) || vp.span <= 0
    || !Number.isFinite(viewW) || viewW <= 0) return null
  const worldPerPx = vp.span / viewW
  if (!Number.isFinite(worldPerPx) || worldPerPx <= 0) return null
  // 没有任何整档能落在上限内（视口像素远多于世界单位）时不画，免得超宽
  let world: number | null = null
  for (const tick of SCALE_TICKS) {
    if (tick / worldPerPx <= SCALE_MAX_PX) world = tick
  }
  if (world === null) return null
  const px = world / worldPerPx
  return { world, px, text: `${world} 世界单位` }
}

/** 缩放档的图例行，文案取 zoomSteps 的 label，不另写一份 */
export function zoomLegend(): Array<{ level: number; label: string; detail: string }> {
  return zoomSteps().map((s) => ({
    level: s.level,
    label: s.label,
    detail: `视口 ${s.span} 单位`,
  }))
}

/** 图元图例：数量从 MARKERS 现算，既有表改一行这里自动跟 */
export function overlayLegend(): Array<{
  kind: OverlayMarker['kind']; label: string; count: number
}> {
  const counts = { landmark: 0, waystation: 0, gate: 0 }
  for (const m of MARKERS) counts[m.kind]++
  return [
    { kind: 'landmark', label: '地标', count: counts.landmark },
    { kind: 'waystation', label: '驿站', count: counts.waystation },
    { kind: 'gate', label: '关隘', count: counts.gate },
  ]
}

/** 一个图元的标签摆放：归一化屏幕坐标 + 相对图元的像素偏移 */
export interface LabelPlacement {
  marker: OverlayMarker
  nx: number
  ny: number
  dx: number
  dy: number
}

/** 四个候选标签角，默认在正上方；同格碰撞时依次换角 */
const LABEL_OFFSETS = [
  { dx: 0, dy: -14 }, { dx: 14, dy: 0 }, { dx: 0, dy: 14 }, { dx: -14, dy: 0 },
] as const
/** 归一化坐标的量化格边长：同一格内视为标签会压在一起 */
const LABEL_CELL = 0.02

/**
 * 标签避让（纯数据）：按 y、x 排序后贪心给每个图元挑一个还没被同格占用的角。
 * 返回相对偏移让画法层摆文字，不改图元本身；坏视口返回空数组。
 */
export function labelLayout(
  markers: readonly OverlayMarker[], vp: OverlayViewport,
): LabelPlacement[] {
  if (!vp || !Number.isFinite(vp.span) || vp.span <= 0) return []
  const visible: Array<{ marker: OverlayMarker; nx: number; ny: number }> = []
  for (const m of markers ?? []) {
    if (!inViewport(m.x, m.y, vp)) continue
    const n = worldToOverlay(m.x, m.y, vp)
    if (n) visible.push({ marker: m, nx: n.x, ny: n.y })
  }
  visible.sort((a, b) => a.ny - b.ny || a.nx - b.nx || a.marker.id.localeCompare(b.marker.id))
  const used = new Set<string>()
  return visible.map(({ marker, nx, ny }) => {
    const key = `${Math.floor(nx / LABEL_CELL)},${Math.floor(ny / LABEL_CELL)}`
    let slot = 0
    while (slot < LABEL_OFFSETS.length - 1 && used.has(`${key}:${slot}`)) slot++
    used.add(`${key}:${slot}`)
    const o = LABEL_OFFSETS[slot]
    return { marker, nx, ny, dx: o.dx, dy: o.dy }
  })
}

/** 叠层结构自检结果，供启动自检与 falsifier 复用 */
export interface OverlayAudit {
  polygons: number
  uniquePolygonIds: number
  cornersInWorld: boolean
  centersMatch: boolean
  zoomSteps: number
  zoomsDecreasing: boolean
  markers: number
  uniqueMarkerIds: number
  markersInWorld: boolean
  ok: boolean
}

/** 结构不变量审计：九域/四档/图元表齐全、id 唯一、几何自洽。纯读取，不改状态 */
export function auditOverlay(): OverlayAudit {
  const uniquePolygonIds = new Set(POLYGONS.map((p) => p.id)).size
  let cornersInWorld = true
  let centersMatch = true
  for (const p of POLYGONS) {
    if (p.corners.length !== 4) cornersInWorld = false
    for (const c of p.corners) {
      if (!Number.isFinite(c.x) || !Number.isFinite(c.y)
        || c.x < 0 || c.x > GREATER_W || c.y < 0 || c.y > GREATER_H) cornersInWorld = false
    }
    const cx = p.corners.reduce((s, c) => s + c.x, 0) / p.corners.length
    const cy = p.corners.reduce((s, c) => s + c.y, 0) / p.corners.length
    if (cx !== p.center.x || cy !== p.center.y) centersMatch = false
  }
  const steps = zoomSteps()
  const zoomsDecreasing = steps.length === 4 && steps.every(
    (s, i) => Number.isFinite(s.span) && s.span > 0
      && (i === 0 || s.span < steps[i - 1].span),
  )
  const uniqueMarkerIds = new Set(MARKERS.map((m) => m.id)).size
  const markersInWorld = MARKERS.every((m) => Number.isFinite(m.x) && Number.isFinite(m.y)
    && m.x >= 0 && m.x < GREATER_W && m.y >= 0 && m.y < GREATER_H)
  const polygons = POLYGONS.length
  const markers = MARKERS.length
  return {
    polygons,
    uniquePolygonIds,
    cornersInWorld,
    centersMatch,
    zoomSteps: steps.length,
    zoomsDecreasing,
    markers,
    uniqueMarkerIds,
    markersInWorld,
    ok: polygons === 9 && uniquePolygonIds === polygons && cornersInWorld && centersMatch
      && zoomsDecreasing && uniqueMarkerIds === markers && markersInWorld,
  }
}
