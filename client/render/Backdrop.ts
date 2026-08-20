import Phaser from 'phaser'
import { CENTER_X, CENTER_Y, RING_INNER, RING_MID } from '../../shared/constants'
import { ringAt, type MapDef, type Terrain } from '../../shared/map'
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
const GRASS_LIGHT = 0x55803d
const SOIL = 0x6b4f34
const SAND = 0x8a7a55
const RUIN_FLOOR = 0x6e6a5f

const RING_FILL: Record<Terrain, number> = {
  bamboo: GRASS,
  creek: SAND,
  ruins: RUIN_FLOOR,
}

/**
 * 三环地面。没有视差层——俯视角摄像机两轴都动，横版那套「远景移动慢」
 * 在这里会看起来像地面在滑。纵深靠 Sprites.ts 的竖立障碍与阴影表达。
 *
 * 一次性画进一块 Graphics，深度压在所有实体之下。
 * 2400×2400 铺 64px 格子是 1406 次填充，只在 create() 跑一次，可以接受。
 */
export function drawBackdrop(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics().setDepth(-100000)
  const rng = makeRng(20260820)

  // 底色：从外到内叠三层。
  // 原来是按 64px 方块逐格查 ringAt 填色，1406 次填充换来一圈块状锯齿——
  // 环本来就是圆的，直接画两个椭圆叠上去，3 次填充而且边界是真的圆。
  g.fillStyle(RING_FILL.ruins, 1)
  g.fillRect(0, screenY(0), map.width, map.height * Y_SCALE)
  g.fillStyle(RING_FILL.creek, 1)
  g.fillEllipse(CENTER_X, screenY(CENTER_Y), RING_MID * 2, RING_MID * 2 * Y_SCALE)
  g.fillStyle(RING_FILL.bamboo, 1)
  g.fillEllipse(CENTER_X, screenY(CENTER_Y), RING_INNER * 2, RING_INNER * 2 * Y_SCALE)

  // 环的分界线：两道淡色圆环，让「越往外越强」看得见
  g.lineStyle(3, 0xffffff, 0.08)
  for (const r of [RING_INNER, RING_MID]) {
    g.strokeEllipse(CENTER_X, screenY(CENTER_Y), r * 2, r * 2 * Y_SCALE)
  }

  // 散落装饰：内环草簇、中环碎砂、外环碎石。纯装饰，不参与碰撞
  for (let i = 0; i < 2600; i++) {
    const x = rng() * map.width
    const y = rng() * map.height
    const sy = screenY(y)
    switch (ringAt(x, y)) {
      case 'bamboo':
        g.fillStyle(GRASS_LIGHT, 0.5)
        g.fillRect(x, sy, 2 + rng() * 5, 2)
        break
      case 'creek':
        g.fillStyle(SOIL, 0.4)
        g.fillCircle(x, sy, 1 + rng() * 2)
        break
      case 'ruins':
        g.fillStyle(0x8d887b, 0.45)
        g.fillRect(x, sy, 3 + rng() * 6, 2 + rng() * 2)
        break
    }
  }

  // 中心村的地面：一块压在角块之下的石铺，读作「这里是村子」
  g.fillStyle(0x7a7364, 0.55)
  g.fillEllipse(CENTER_X, screenY(CENTER_Y), 440, 440 * Y_SCALE)
}
