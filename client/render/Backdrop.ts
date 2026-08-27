import Phaser from 'phaser'
import { CENTER_X, CENTER_Y, RING_INNER, RING_MID, RING_OUTER } from '../../shared/constants'
import { ringBoundary, type MapDef, type Terrain } from '../../shared/map'
import { screenY, Y_SCALE } from './project'

/** 与 Sprites.ts 同一套确定式伪随机 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const GRASS = 0x466b34
const SAND = 0x8a7a55
const RUIN_FLOOR = 0x6e6a5f
/**
 * 乱石岗。**比古迹带更冷更暗**：它压在谷壁脚下，那儿是背光的碎石堆。
 * 古迹带是偏暖的灰（人住过的地方），这一带要偏青灰（没人管的地方）。
 * 两带挨着，色相不分开的话读作同一片地。
 */
const SCREE_FLOOR = 0x565b5c

const RING_FILL: Record<Terrain, number> = {
  bamboo: GRASS,
  creek: SAND,
  ruins: RUIN_FLOOR,
  scree: SCREE_FLOOR,
}

/**
 * 村口石铺的边界半径（世界像素）。
 *
 * **必须是纯函数，而且两处共用。** Backdrop 铺石色的底、ground.ts 在上面撒石缝，
 * 原来一个用这条不规则曲线、一个用固定半径 205 的圆，边上就有一圈石块落在
 * 铺石外面的草地上。写成一个导出的函数，两边就不会再各画一套。
 */
export function pavingRadiusAt(angle: number): number {
  return 208 + Math.sin(angle * 3 + 1.4) * 26 + Math.sin(angle * 7 - 0.5) * 14
}

/** 把世界坐标的闭合轮廓压成屏幕坐标。只有 project.ts 知道 Y_SCALE */
function toScreen(pts: { x: number; y: number }[]): Phaser.Math.Vector2[] {
  return pts.map((p) => new Phaser.Math.Vector2(p.x, screenY(p.y)))
}

/**
 * 三环地面的**底色层**。地被物、小径这些细节在 ground.ts 里另画一层。
 * 没有视差层——俯视角摄像机两轴都动，横版那套「远景移动慢」在这里会看起来
 * 像地面在滑。纵深靠 Sprites.ts 的竖立障碍与阴影表达。
 *
 * 轮廓一律走 shared/map.ts 的 ringBoundary，**不能自己画椭圆**：
 * 地带边界是不规则的，自己画椭圆会和 ringAt 的判定错开，
 * 走到「看着还是竹林、地被物却已经按溪谷撒」的地方。
 */
export function drawBackdrop(scene: Phaser.Scene, map: MapDef): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(-100000)

  // 从外到内叠三层：外环铺满整图，中环、内环各盖一个不规则多边形上去
  // 最外那一带铺满整张图，里面三带一层层盖上去。**顺序即层序**
  g.fillStyle(RING_FILL.scree, 1)
  g.fillRect(0, screenY(0), map.width, map.height * Y_SCALE)
  for (const [base, color] of [
    [RING_OUTER, RING_FILL.ruins],
    [RING_MID, RING_FILL.creek],
    [RING_INNER, RING_FILL.bamboo],
  ] as const) {
    g.fillStyle(color, 1)
    g.fillPoints(toScreen(ringBoundary(base)), true)
  }

  // 地带分界：两道淡色轮廓线，让「越往外越强」看得见
  g.lineStyle(3, 0xffffff, 0.08)
  for (const base of [RING_INNER, RING_MID, RING_OUTER]) {
    g.strokePoints(toScreen(ringBoundary(base)), true)
  }

  // 中心村的地面：压在院墙之下的石铺。边缘也做成不规则的——
  // 正圆的石铺配上不对称的院落会显得石铺是后贴上去的
  const paving: { x: number; y: number }[] = []
  for (let i = 0; i < 40; i++) {
    const a = (Math.PI * 2 * i) / 40
    const r = pavingRadiusAt(a)
    paving.push({ x: CENTER_X + Math.cos(a) * r, y: CENTER_Y + Math.sin(a) * r })
  }
  g.fillStyle(0x7a7364, 0.55)
  g.fillPoints(toScreen(paving), true)

  // 交界处的过渡不在这一层做。ground.ts 已经用「采样点与偏移点分属两环」
  // 的判据把色界咬成犬牙，比这里沿边界撒一圈碎料细得多。
  // 同一件事留一处实现就够。
  return g
}
