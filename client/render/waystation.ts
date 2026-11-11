import type Phaser from 'phaser'
import {
  WAYSTATIONS, WAYSTATION_RANGE, nearWaystation, type Waystation,
} from '../../shared/waystation'
import { hitchingPost } from './props'
import { depthOf, screenY, Y_SCALE } from './project'

/**
 * 驿站层 —— 把 shared/waystation.ts 里那九座画到地图上，并在玩家走近时
 * 给一句「按 E 发车」。
 *
 * 形制是**拴马桩 + 一面幡**：驿站在汉代就是换马的站口，拴马桩已经在道具库里
 * （props.hitchingPost），再插一根挑着幡的杆子就读得出「这儿能发车」。
 * 幡用暖黄，和界碑的石灰色分得开 —— 两者常常立在同一条地带边界上，
 * 同色的话远看是两块一样的东西。
 *
 * 与 NpcLayer 同一套路：桩与幡是**静态几何**，烤成一张带深度的贴图，
 * 每帧变的只有名字牌的亮度与那句提示要不要显示。
 * 半径判定走 nearWaystation，和服务端是同一个函数 —— 客户端只决定显不显示，
 * 能不能发车由服务端说了算（见 server/net.ts 的 handleTravel）。
 */

/**
 * 桩 + 幡在屏幕上占的方框。宁可给大，多出来的是透明像素。
 *
 * 左边界 -54 是给拴马桩的**绳圈**留的：桩摆在 def.x - 22，绳圈最左到
 * def.x - 47.5（`side = -1`、绳尾半径 5.5 + 描边 0.6）。原来给 -40 时绳圈
 * 被裁掉一截，九座驿站全用同一个种子所以九座都被裁，由
 * tests/scenerySpriteClip.test.ts 兜住。
 */
const BOUNDS = { left: -54, right: 46, top: -104, bottom: 16 }

/** 幡杆有多高。要明显高过拴马桩（38），远处才看得见 */
const POLE_H = 86

const POLE = 0x6b5a3c
const FLAG = 0xe0a53c
const FLAG_DARK = 0xb87c23
const ROPE = 0xcbb994

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 每座驿站用自己的种子。
 *
 * 原来九座都传同一个 `makeRng(0x51ed270b)`——同一个种子重置九次，
 * 等于九座长得一模一样，拴马桩那点随机（绳往哪边垂、垂多远、桩多高）全废了。
 * 种子从 id 现算，所以**每座仍然是确定的**（场景每次打开必须一样），
 * 只是彼此不同。
 */
function seedOf(id: string): number {
  let h = 0x51ed270b
  for (let i = 0; i < id.length; i++) {
    h = (Math.imul(h, 1664525) + id.charCodeAt(i)) >>> 0
  }
  return h
}

/** 一面挑在杆子上的幡。杆在左、幡往右飘，末端做成两个燕尾 */
function banner(g: Phaser.GameObjects.Graphics, sx: number, groundSy: number): void {
  // 杆脚的一小圈土，让杆子看着是插在地里而不是浮着
  g.fillStyle(0x2a2418, 0.28)
  g.fillEllipse(sx, groundSy, 16, 16 * Y_SCALE)

  g.fillStyle(POLE, 1)
  g.fillRect(sx - 2, groundSy - POLE_H, 4, POLE_H)
  // 受光面：左侧一条亮边，杆子才是圆的
  g.fillStyle(0x8a7550, 1)
  g.fillRect(sx - 2, groundSy - POLE_H, 1.5, POLE_H)

  const ty = groundSy - POLE_H + 6
  const bh = 34
  // 幡面：上宽下窄，右缘两个燕尾
  g.fillStyle(FLAG_DARK, 1)
  g.fillPoints([
    { x: sx + 1, y: ty },
    { x: sx + 34, y: ty + 4 },
    { x: sx + 26, y: ty + bh / 2 },
    { x: sx + 33, y: ty + bh },
    { x: sx + 1, y: ty + bh - 3 },
  ] as Phaser.Types.Math.Vector2Like[], true)
  g.fillStyle(FLAG, 1)
  g.fillPoints([
    { x: sx + 2, y: ty + 2 },
    { x: sx + 28, y: ty + 5.5 },
    { x: sx + 21, y: ty + bh / 2 },
    { x: sx + 27, y: ty + bh - 3 },
    { x: sx + 2, y: ty + bh - 5 },
  ] as Phaser.Types.Math.Vector2Like[], true)
  // 幡上的两道横纹，别写字 —— 这个尺寸上的字只会糊成两团
  g.lineStyle(1.5, FLAG_DARK, 0.8)
  g.lineBetween(sx + 4, ty + 11, sx + 24, ty + 13)
  g.lineBetween(sx + 4, ty + 21, sx + 22, ty + 22.5)
  // 挑绳
  g.lineStyle(1, ROPE, 0.85)
  g.lineBetween(sx, ty - 3, sx + 8, ty + 1)
}

interface View {
  def: Waystation
  label: Phaser.GameObjects.Text
  hint: Phaser.GameObjects.Text
}

export class WaystationLayer {
  private views: View[] = []

  constructor(scene: Phaser.Scene) {
    const pad = scene.add.graphics()
    for (const def of WAYSTATIONS) {
      const sy = screenY(def.y)
      pad.clear()
      banner(pad, def.x, sy)
      // 拴马桩挪到幡杆左边一点，两件东西不叠在一根线上。
      // 每座用自己的种子：九座都是一个样子的话，那点随机就白做了
      hitchingPost(pad, def.x - 22, sy + 4, makeRng(seedOf(def.id)))
      const x = def.x + BOUNDS.left
      const y = sy + BOUNDS.top
      scene.add
        .renderTexture(x, y, BOUNDS.right - BOUNDS.left, BOUNDS.bottom - BOUNDS.top)
        .setOrigin(0, 0)
        .setDepth(depthOf(def.y) + 0.5)
        .draw(pad, -x, -y)

      const label = scene.add
        .text(def.x, sy - POLE_H - 12, def.name, {
          fontSize: '13px', color: '#ffd479',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(depthOf(def.y) + 1)
      const hint = scene.add
        .text(def.x, sy - POLE_H + 4, '按 E 发车', {
          fontSize: '12px', color: '#cfe4ff',
          stroke: '#05070b', strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(depthOf(def.y) + 1)
        .setVisible(false)
      this.views.push({ def, label, hint })
    }
    pad.destroy()
  }

  /**
   * 玩家动了之后刷新提示。名字牌离得远时压暗 —— 九块亮黄的牌子同时亮着
   * 会把地图变成一张路标图，而它只在走近时才有用。
   */
  update(px: number, py: number): void {
    const here = nearWaystation(px, py)
    for (const v of this.views) {
      const near = here?.id === v.def.id
      v.hint.setVisible(near)
      // 远处也留一点亮度：驿站是导航目标，「远远看见一面幡」正是它的用途，
      // 所以压得比 NPC 那 0.55 轻一档
      v.label.setAlpha(near ? 1 : 0.7)
    }
  }
}

export { WAYSTATION_RANGE }
