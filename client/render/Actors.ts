import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import { MOB_H, PLAYER_H } from '../../shared/constants'
import type { ClassId } from '../../shared/types'
import { Y_SCALE } from './project'

/**
 * 角色细节层：武器、配件、朝向标记。
 *
 * 为什么单独一层：身体本体是一个 Phaser.Rectangle，受击闪白靠 setFillStyle 改它的
 * 填充色，换成容器或多形体就得重写那条链路。所以身体保持一个纯色矩形不动，
 * 武器和配件画在**每个角色各自的一块 Graphics** 上，深度跟着身体走。
 *
 * 为什么不用一整块共享 Graphics：一块 Graphics 只能有一个深度，武器就会盖到
 * 站在它前面的角色身上。一人一块虽然对象多一点（20 人 + 8 怪 = 28 块），
 * 但深度是对的，而且每帧只是重画几条线，开销可以忽略。
 *
 * 朝向：横版时代只有左右两个朝向，俯视角下 facing 是弧度但身体是个矩形，
 * 完全看不出来。这一层把朝向变成可见的两件东西——**武器指向** +
 * **脚下的朝向标记**。
 *
 * 武器形制的依据（如实标注）：
 *   剑侍   长剑   —— 招式名「横剑击」「剑荡八荒」，剑无疑
 *   豪杰   大斧   —— 招式名「斧击 / 开山斧」「霸王斧」，斧无疑
 *   唤灵   法铃   —— 官方职业页明写「武器：法铃」，见 reference 文档第 3 节
 *   阴阳士 火符   —— 官方未见武器说明；招式「炽炎袭」「狂炎涌」是火系，
 *                    这里按火系法器自创
 *   仙术士 法杖   —— 官方未见武器说明；招式「寒冰刺」「真元入体」是冰系加治疗，
 *                    这里按法杖自创
 *   游侠   弓     —— 官方定位「弓弩，远程物理」，招式「白羽箭」，弓无疑
 */

/** 把「世界朝向」投影成屏幕方向的单位向量。纵向要压 Y_SCALE，否则斜向看着不对 */
function screenDir(facing: number): { dx: number; dy: number } {
  const dx = Math.cos(facing)
  const dy = Math.sin(facing) * Y_SCALE
  const len = Math.hypot(dx, dy) || 1
  return { dx: dx / len, dy: dy / len }
}

/** 脚下的朝向标记：一个贴地的小三角，指着角色面朝的方向 */
function facingPip(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, facing: number,
  r: number, color: number,
): void {
  const { dx, dy } = screenDir(facing)
  // 垂直方向，用来撑出三角的底边
  const px = -dy
  const py = dx
  const tip = 1.35
  const half = 0.42
  g.fillStyle(color, 0.75)
  g.fillTriangle(
    sx + dx * r * tip, sy + dy * r * tip,
    sx + px * r * half, sy + py * r * half,
    sx - px * r * half, sy - py * r * half,
  )
}

/** 剑侍：细长剑身 + 十字护手，斜举在身侧 */
function swordArm(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const px = -dy
  const py = dx
  const gx = hx + dx * 8
  const gy = hy + dy * 8
  const tx = hx + dx * 34
  const ty = hy + dy * 34
  // 剑身
  g.lineStyle(3, 0xdfe6f2, 1)
  g.lineBetween(gx, gy, tx, ty)
  // 护手：垂直于剑身的一小横
  g.lineStyle(3, 0xc8a24a, 1)
  g.lineBetween(gx + px * 6, gy + py * 6, gx - px * 6, gy - py * 6)
  // 剑尖高光
  g.fillStyle(0xffffff, 0.9)
  g.fillCircle(tx, ty, 2)
}

/** 豪杰：粗柄 + 梯形斧刃，斧头明显比剑大一圈 */
function axeArm(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const px = -dy
  const py = dx
  const bx = hx + dx * 6
  const by = hy + dy * 6
  const ex = hx + dx * 30
  const ey = hy + dy * 30
  // 斧柄
  g.lineStyle(4, 0x7a5a37, 1)
  g.lineBetween(bx, by, ex, ey)
  // 斧刃：柄末端一片梯形
  g.fillStyle(0xcfd6e0, 1)
  g.fillPoints([
    new Phaser.Geom.Point(ex + px * 11, ey + py * 11),
    new Phaser.Geom.Point(ex + dx * 10 + px * 7, ey + dy * 10 + py * 7),
    new Phaser.Geom.Point(ex + dx * 10 - px * 7, ey + dy * 10 - py * 7),
    new Phaser.Geom.Point(ex - px * 11, ey - py * 11),
  ], true)
  g.lineStyle(1, 0x8f96a3, 1)
  g.strokeCircle(ex, ey, 2)
}

/** 阴阳士：手边一枚火符 + 两片火苗 */
function fireTalisman(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const px = -dy
  const py = dx
  const cx = hx + dx * 16
  const cy = hy + dy * 16
  // 符纸：一片小长条
  g.fillStyle(0xf2e6c8, 1)
  g.fillPoints([
    new Phaser.Geom.Point(cx + px * 5 - dx * 7, cy + py * 5 - dy * 7),
    new Phaser.Geom.Point(cx + px * 5 + dx * 7, cy + py * 5 + dy * 7),
    new Phaser.Geom.Point(cx - px * 5 + dx * 7, cy - py * 5 + dy * 7),
    new Phaser.Geom.Point(cx - px * 5 - dx * 7, cy - py * 5 - dy * 7),
  ], true)
  g.lineStyle(1, 0xc0392b, 0.9)
  g.lineBetween(cx - dx * 5, cy - dy * 5, cx + dx * 5, cy + dy * 5)
  // 火苗：两片朝上的三角
  g.fillStyle(0xff7a2f, 0.95)
  g.fillTriangle(cx - 4, cy - 4, cx, cy - 16, cx + 4, cy - 4)
  g.fillStyle(0xffd98a, 0.95)
  g.fillTriangle(cx - 2, cy - 5, cx + 1, cy - 12, cx + 3, cy - 5)
}

/** 仙术士：长法杖 + 杖头冰晶 */
function iceStaff(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const tx = hx + dx * 12
  const ty = hy + dy * 12 - 22
  // 杖身：从手斜举到头顶前方
  g.lineStyle(3, 0x8a6a45, 1)
  g.lineBetween(hx, hy + 6, tx, ty)
  // 杖头冰晶：一个菱形
  g.fillStyle(0x7fd8ff, 1)
  g.fillPoints([
    new Phaser.Geom.Point(tx, ty - 9),
    new Phaser.Geom.Point(tx + 6, ty),
    new Phaser.Geom.Point(tx, ty + 9),
    new Phaser.Geom.Point(tx - 6, ty),
  ], true)
  g.fillStyle(0xffffff, 0.8)
  g.fillCircle(tx, ty - 2, 2)
}

/** 唤灵：法铃（官方明写的武器）+ 两条飘着的符 */
function spiritBell(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const bx = hx + dx * 15
  const by = hy + dy * 15
  // 铃身：上窄下宽的梯形
  g.fillStyle(0xe8c24a, 1)
  g.fillPoints([
    new Phaser.Geom.Point(bx - 5, by - 8),
    new Phaser.Geom.Point(bx + 5, by - 8),
    new Phaser.Geom.Point(bx + 8, by + 5),
    new Phaser.Geom.Point(bx - 8, by + 5),
  ], true)
  // 铃口与铃舌
  g.fillStyle(0x8a6a1e, 1)
  g.fillRect(bx - 8, by + 4, 16, 2)
  g.fillCircle(bx, by + 8, 2.5)
  // 提梁
  g.lineStyle(2, 0x8a6a1e, 1)
  g.lineBetween(bx - 2, by - 8, bx + 2, by - 8)
  // 符咒：两条飘在铃后面的纸条
  g.fillStyle(0xf2e6c8, 0.9)
  g.fillRect(bx - dx * 10 - 2, by - dy * 10 - 14, 4, 11)
  g.fillRect(bx - dx * 15 - 1, by - dy * 15 - 11, 3, 9)
}

/** 游侠：拉开的弓 + 搭在弦上的箭。弓背朝前，一眼看出是远程 */
function bow(g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }): void {
  const { dx, dy } = d
  const px = -dy
  const py = dx
  const cx = hx + dx * 13
  const cy = hy + dy * 13
  // 弓背：三段折线近似一段弧，两端往回收
  const t1x = cx + px * 15 - dx * 4
  const t1y = cy + py * 15 - dy * 4
  const t2x = cx - px * 15 - dx * 4
  const t2y = cy - py * 15 - dy * 4
  g.lineStyle(3, 0x8a6a45, 1)
  g.beginPath()
  g.moveTo(t1x, t1y)
  g.lineTo(cx + dx * 5, cy + dy * 5)
  g.lineTo(t2x, t2y)
  g.strokePath()
  // 弓弦：两端直连，被箭往后拉出一个尖
  g.lineStyle(1, 0xe8e2d0, 0.95)
  g.beginPath()
  g.moveTo(t1x, t1y)
  g.lineTo(cx - dx * 7, cy - dy * 7)
  g.lineTo(t2x, t2y)
  g.strokePath()
  // 箭：白羽箭，箭杆 + 白色箭羽
  g.lineStyle(2, 0xdfe6f2, 1)
  g.lineBetween(cx - dx * 8, cy - dy * 8, cx + dx * 14, cy + dy * 14)
  g.fillStyle(0xffffff, 0.95)
  g.fillTriangle(
    cx - dx * 8, cy - dy * 8,
    cx - dx * 14 + px * 4, cy - dy * 14 + py * 4,
    cx - dx * 14 - px * 4, cy - dy * 14 - py * 4,
  )
}

const ARMS: Record<ClassId, (g: Phaser.GameObjects.Graphics, hx: number, hy: number, d: { dx: number; dy: number }) => void> = {
  jianshi: swordArm,
  haojie: axeArm,
  yinyangshi: fireTalisman,
  xianshushi: iceStaff,
  huanling: spiritBell,
  youxia: bow,
}

/**
 * 画一个玩家的细节。(sx, sy) 是脚下那个点的屏幕坐标，与身体的 origin 对齐。
 * 调用方负责 clear() 与 setDepth()。
 */
export function drawPlayerDetail(
  g: Phaser.GameObjects.Graphics,
  cls: ClassId, sx: number, sy: number, facing: number, dead: boolean,
): void {
  g.clear()
  if (dead) return
  const cfg = CLASSES[cls]
  const d = screenDir(facing)

  facingPip(g, sx, sy, facing, 13, cfg.tint)

  // 头：比身体窄一圈的方块，压在身体顶上。有了头才看得出是个人不是块砖
  const headY = sy - PLAYER_H
  g.fillStyle(0xe8d3b0, 1)
  g.fillRect(sx - 7, headY - 11, 14, 12)
  // 头巾/发：朝向那一侧留白，背面压深色，斜看也分得出前后
  g.fillStyle(0x2f3542, 1)
  g.fillRect(sx - 7, headY - 13, 14, 5)
  g.fillRect(sx - d.dx * 7 - 2, headY - 12, 4, 3)

  // 腰带：把上下身分开，人形立刻清楚
  g.fillStyle(0x000000, 0.28)
  g.fillRect(sx - 16, sy - 22, 32, 3)

  // 武器：手的位置在身体中段偏朝向一侧
  ARMS[cls](g, sx + d.dx * 9, sy - 26 + d.dy * 5, d)
}

/**
 * 画一只怪的细节。(sx, sy) 是脚下那个点的屏幕坐标。
 *
 * 三种怪的形体依据的是名字本身：
 *   竹叶青 —— 蛇。三角头、竖瞳、分叉的舌，身体低平不立起来
 *   小猕猴 —— 猴。圆耳、长尾巴、浅色脸盘
 *   红貂   —— 貂。尖耳、细长身子、蓬松大尾
 * 这三个形体是按名字自创的（官方没有可机读的怪物外观说明），
 * 但「竹叶青是绿的」这一点是名字本身就写着的。
 */
export function drawMobDetail(
  g: Phaser.GameObjects.Graphics,
  shape: 'snake' | 'monkey' | 'marten',
  tint: number, sx: number, sy: number, facing: number, dead: boolean,
): void {
  g.clear()
  if (dead) return
  const d = screenDir(facing)
  facingPip(g, sx, sy, facing, 12, tint)

  if (shape === 'snake') {
    // 头：朝向那一头的三角，比身体略高一点
    const hx = sx + d.dx * 24
    const hy = sy - 9 + d.dy * 6
    const px = -d.dy
    const py = d.dx
    g.fillStyle(tint, 1)
    g.fillTriangle(
      hx + d.dx * 11, hy + d.dy * 11,
      hx + px * 8, hy + py * 8,
      hx - px * 8, hy - py * 8,
    )
    // 竖瞳
    g.fillStyle(0x1d1d1d, 1)
    g.fillCircle(hx + d.dx * 3 + px * 3, hy + d.dy * 3 + py * 3, 1.6)
    g.fillCircle(hx + d.dx * 3 - px * 3, hy + d.dy * 3 - py * 3, 1.6)
    // 分叉的舌
    g.lineStyle(1.5, 0xd94f6a, 1)
    const tx = hx + d.dx * 17
    const ty = hy + d.dy * 17
    g.lineBetween(hx + d.dx * 10, hy + d.dy * 10, tx, ty)
    g.lineBetween(tx, ty, tx + d.dx * 4 + px * 3, ty + d.dy * 4 + py * 3)
    g.lineBetween(tx, ty, tx + d.dx * 4 - px * 3, ty + d.dy * 4 - py * 3)
    // 背上的深色菱纹
    g.fillStyle(0x3f6b23, 0.85)
    for (let i = -1; i <= 1; i++) {
      const bx = sx + d.dx * i * 11
      const by = sy - 9 + d.dy * i * 7
      g.fillTriangle(bx, by - 5, bx + 5, by, bx, by + 5)
    }
    return
  }

  if (shape === 'monkey') {
    const headY = sy - 34
    // 两只圆耳朵
    g.fillStyle(tint, 1)
    g.fillCircle(sx - 12, headY - 2, 5)
    g.fillCircle(sx + 12, headY - 2, 5)
    // 脸盘：浅色，一眼看出是猴
    g.fillStyle(0xe0c39a, 1)
    g.fillEllipse(sx, headY + 2, 18, 15)
    g.fillStyle(0x2b2b2b, 1)
    g.fillCircle(sx - 4, headY, 1.7)
    g.fillCircle(sx + 4, headY, 1.7)
    g.lineStyle(1.2, 0x7a5c3a, 1)
    g.lineBetween(sx - 3, headY + 6, sx + 3, headY + 6)
    // 尾巴：从背面翘起来的一条弧
    g.lineStyle(3, tint, 1)
    const bx = sx - d.dx * 14
    const by = sy - 8 - d.dy * 6
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(bx - d.dx * 10, by - 12)
    g.lineTo(bx - d.dx * 6, by - 24)
    g.strokePath()
    return
  }

  // marten：细长身子 + 尖耳 + 蓬松大尾
  const headY = sy - 22
  const hx = sx + d.dx * 16
  g.fillStyle(tint, 1)
  // 尖耳
  g.fillTriangle(hx - 5, headY - 4, hx - 1, headY - 13, hx + 2, headY - 4)
  g.fillTriangle(hx + 3, headY - 4, hx + 7, headY - 12, hx + 10, headY - 4)
  // 头
  g.fillEllipse(hx + 2, headY, 17, 13)
  // 吻部
  g.fillStyle(0xf0e0d0, 1)
  g.fillTriangle(hx + d.dx * 8, headY + 1, hx + d.dx * 15, headY + 3, hx + d.dx * 8, headY + 6)
  g.fillStyle(0x2b2b2b, 1)
  g.fillCircle(hx + 1, headY - 1, 1.7)
  // 蓬松尾：背面三段渐粗
  const tx0 = sx - d.dx * 16
  g.fillStyle(tint, 0.95)
  g.fillEllipse(tx0 - d.dx * 6, sy - 12, 14, 9)
  g.fillEllipse(tx0 - d.dx * 15, sy - 17, 17, 11)
  g.fillEllipse(tx0 - d.dx * 24, sy - 23, 14, 13)
}
