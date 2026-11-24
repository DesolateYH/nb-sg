/**
 * 九域坐标系的呈现层 —— 把 worldBounds 的几何结果翻成玩家读得懂的域名、定位串、
 * 方位与图例。纯派生：不存状态、不进协议、不进存档，几何判定一律回 worldBounds /
 * regions，本层只负责取名字与拼文案。
 *
 * ⚠ 域名 / 定位 / 图例文案都是 run5 蓝图下的 demo 自创内容，官方只给了「巴郡东郊」。
 */
import {
  ALL_PROVINCES, GREATER_W, GREATER_H, PROVINCE_SIZE,
  provinceCell, provinceAt, regionAtWorld, localAt, worldAt,
  type ProvinceId,
} from './worldBounds'
import { regionOf } from './regions'

/** 九域展示名 */
export const PROVINCE_NAMES: Record<ProvinceId, string> = {
  beimo: '北漠', tianqiong: '天穹', donglai: '东莱',
  xichui: '西陲', zhongzhou: '中州', donghai: '东海',
  huoshan: '火山', youxu: '幽墟', nanjiang: '南疆',
}

/** 一句话定位，给地图标签 / 图志列表用 */
export const PROVINCE_MOTTOS: Record<ProvinceId, string> = {
  beimo: '风沙埋城', tianqiong: '浮岛连天', donglai: '仙山日出',
  xichui: '关山万里', zhongzhou: '九域中枢', donghai: '万顷碧波',
  huoshan: '熔岩裂谷', youxu: '幽冥不夜', nanjiang: '瘴林深处',
}

/** id 是不受信任输入（存档 / 消息 / 原型链），先收窄再查表 */
function known(id: string): ProvinceId | null {
  return typeof id === 'string' && provinceCell(id) ? (id as ProvinceId) : null
}

export function provinceDisplayName(id: string): string {
  const key = known(id)
  return key ? PROVINCE_NAMES[key] : ''
}

/** 域名 · 一句话定位。未知 id 返回空串，不给半截文案 */
export function provinceLabel(id: string): string {
  const key = known(id)
  return key ? `${PROVINCE_NAMES[key]} · ${PROVINCE_MOTTOS[key]}` : ''
}

/** 世界坐标 → 「域·地带 (局部x,局部y)」。坏读数 / 界外返回空串 */
export function formatWorldCoord(x: number, y: number): string {
  const province = provinceAt(x, y)
  const bandId = regionAtWorld(x, y)
  const local = localAt(x, y)
  if (!province || !bandId || !local) return ''
  const band = regionOf(bandId)
  if (!band) return ''
  return `${PROVINCE_NAMES[province]}·${band.name} (${local.lx},${local.ly})`
}

/** 屏幕坐标下的八向（y 向下为南）。同点 / 坏读数返回空串 */
export function compassBearing(
  fromX: number, fromY: number, toX: number, toY: number,
): string {
  if (![fromX, fromY, toX, toY].every(Number.isFinite)) return ''
  const dx = toX - fromX
  const dy = toY - fromY
  if (dx === 0 && dy === 0) return ''
  const dirs = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI
  const idx = ((Math.round(deg / 45) % 8) + 8) % 8
  return dirs[idx]
}

/** 世界地图图例：每域一行，中心坐标由 worldAt 现算 */
export function worldLegendRows(): Array<{
  id: ProvinceId; name: string; label: string; center: { x: number; y: number }
}> {
  const half = PROVINCE_SIZE / 2
  return ALL_PROVINCES.map((id) => {
    const c = worldAt(id, half, half)!
    return { id, name: PROVINCE_NAMES[id], label: provinceLabel(id), center: c }
  })
}

/** 总览文案，数字全部来自 worldBounds 的常量 */
export function worldSummaryText(): string {
  return `九域图志 · ${ALL_PROVINCES.length} 域 · ${GREATER_W}×${GREATER_H} · 中州居中`
}
