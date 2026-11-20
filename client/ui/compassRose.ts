/**
 * 罗盘八向字标的**位置**：纯函数，不碰 Phaser。
 *
 * 为什么要：全屏地图上放大后只看到局部，容易迷失方向；给一个八角罗盘（东
 * 南西北 + 四隅）钉在角落，每角一个字，读图时能立刻对上方位。这里只算
 * 八个字的坐标，画字交给 worldMapView。
 *
 * 世界 y 向下为南（俯视角），所以北在 −y。八向角度从东（0）起每 45° 一格。
 * demo 自创：罗盘是 demo 自加的导航辅助，官方地图没有。
 */
export interface CompassMark {
  x: number
  y: number
  label: string
}

const LABELS = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']

export function compassRose(cx: number, cy: number, radius: number): CompassMark[] {
  if (!Number.isFinite(cx) || !Number.isFinite(cy)
    || !Number.isFinite(radius) || radius <= 0) return []
  const marks = LABELS.map((label, i) => {
    const a = (i * Math.PI) / 4
    return {
      x: cx + Math.cos(a) * radius,
      y: cy + Math.sin(a) * radius,
      label,
    }
  })
  // 有限但极大的中心/半径相加会溢出成 Infinity —— 整批丢掉，不喂给渲染层
  if (marks.some((m) => !Number.isFinite(m.x) || !Number.isFinite(m.y))) return []
  return marks
}
