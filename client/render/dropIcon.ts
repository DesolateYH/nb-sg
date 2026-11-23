import type Phaser from 'phaser'
import { isCrafted } from '../../shared/craft'
import { ITEMS } from '../../shared/items'
import type { ItemId } from '../../shared/types'
import { litColor, mix, shade } from './light'
import { Y_SCALE } from './project'
import { softShadow } from './shadow'

/**
 * 掉落物的图标。
 *
 * 上一版是 `add.rectangle(0, 0, 14, 14, 五铢 ? 金 : 蓝)`——地上所有东西都是
 * 同一个方块，只有两种颜色。一只怪掉六件，玩家只能靠底下那行小字分辨；
 * 而这几件东西（钱、药、材料、秘籍）在玩法上完全不同，**形状本该承担这个区分**。
 *
 * 六种形：钱串 / 药葫芦 / 丹丸 / 兽皮 / 符 / 卷轴。都按同一套规矩画：
 *   - 脚下一枚软阴影，读作「落在地上」
 *   - 主体分亮暗两面，光向走 light.ts（和场景其余部分一致）
 *   - 稀有度靠**底衬光**而不是描边：描边会让六件叠在一起时全是彩色框
 *
 * 上下浮动的动画不在这里——那是 GameScene 每帧给 y 加一个正弦，
 * 图标本身是无状态的。
 */

/** 图标的分类。决定形状 */
export type IconKind = 'coin' | 'gourd' | 'pill' | 'hide' | 'charm' | 'scroll'
  | 'blade' | 'armor' | 'trinket' | 'herb' | 'ore'

/**
 * itemId → 形状。
 *
 * 用一张显式表而不是按 ITEMS[id].kind 分：kind 只有四档
 * （currency / consumable / material / equip），而材料里既有兽皮又有丹丸
 * 又有符、装备里既有刀又有甲，按 kind 分的话它们仍然长得一样。
 */
export const ICON_OF: Record<ItemId, IconKind> = {
  wuzhu: 'coin',
  jinchuangyao: 'gourd',
  xiaoducang: 'pill',
  qingshedan: 'pill',
  dongwupi: 'hide',
  diaopi: 'hide',
  huichengfu: 'charm',
  // 采集物：笋与芦根是「一把植物」，残玉是玉、赤铁矿是石头。
  // **不都塞 pill**：四样全长成一颗丹丸，地上就分不出捡到了什么。
  // 残玉也**不能是 scroll** —— 「只有秘籍是卷轴」是这张表的一条既有断言
  zhusun: 'herb',
  lugen: 'herb',
  canyu: 'trinket',
  chitiekuang: 'ore',
  // 生活职业加工链：半成品/副产品沿用既有形，不新增形（ICON_KINDS 不变）
  zhusi: 'herb',
  zhuxie: 'herb',
  luzha: 'herb',
  lugao: 'pill',
  yufen: 'pill',
  huichunsan: 'pill',
  tieding: 'ore',
  kuangzha: 'ore',
  yufu: 'trinket',
  suiyu: 'trinket',
  tiejian: 'blade',
  taomuzhang: 'blade',
  jingtiedao: 'blade',
  xuanyuzhang: 'blade',
  bujia: 'armor',
  pijia: 'armor',
  // 打造出来的三件。形跟着部位走，色号另给（同形的几件必须分色）
  chitiezhongjian: 'blade',
  canyufuzhang: 'blade',
  xuanshihuxin: 'armor',
  yupei: 'trinket',
  huyufu: 'trinket',
  mj_zhenyuanruti: 'scroll',
  mj_jiandangbahuang: 'scroll',
  mj_bawangfu: 'scroll',
  mj_kuangyanyong: 'scroll',
  mj_lingmaijieluo: 'scroll',
  mj_jianzhen: 'scroll',
}

/**
 * 同形物品的**色号**。
 *
 * 形状只有六种，而掉落表里故意有成对的同类物：竹叶青同时掉小毒囊和青蛇胆
 * （都是丹丸形），红貂同时掉动物皮和貂皮（都是皮形），每只怪都掉两本秘籍。
 * 形状分不开的那几对必须靠颜色分开——否则地上两件东西长得一模一样，
 * 玩家只能读底下那行小字，而这一轮改动的全部目的就是不让他读字。
 *
 * 没列进来的走各自形状的默认色。
 */
const TINT_OF: Partial<Record<ItemId, number>> = {
  // 采集物。同形的两件（笋 / 芦根）必须分色；残玉与另两件玉器也要分开
  zhusun: 0xc8d47a,         // 竹笋：嫩黄绿
  lugen: 0xd9e0c8,          // 芦根：灰白，比笋淡得多
  canyu: 0x8fa89a,          // 残玉：暗青玉，比玉佩的翠色旧一档
  chitiekuang: 0xa55b40,    // 赤铁矿：赤褐，名字里就是赤的
  xiaoducang: 0x8f6fa8,     // 小毒囊：紫，读作毒
  qingshedan: 0x7fc8a0,     // 青蛇胆：青，名字里就有
  dongwupi: 0x9a7448,       // 动物皮：土褐
  diaopi: 0xc4703a,         // 貂皮：偏红棕，比动物皮贵也更跳
  mj_zhenyuanruti: 0x8fd0e8,
  mj_jiandangbahuang: 0xdfe6f2,
  mj_bawangfu: 0xe0a05a,
  mj_kuangyanyong: 0xe8734a,
  mj_lingmaijieluo: 0xb69ae0,
  mj_jianzhen: 0x9fd06a,
  // 装备：同形的几件靠色号分开，与秘籍那一组同一个理由。
  // 四把兵器共用刀形、两件甲共用甲形、两件配饰共用玉形，每件都要有自己的色
  chitiezhongjian: 0xb0523a, // 赤铁重剑：赤铁的红棕，一眼看出不是商店那两把
  canyufuzhang: 0x7fa89a,    // 残玉浮杖：玉青
  xuanshihuxin: 0x6f7a86,    // 玄石护心镜：玄青石
  tiejian: 0xb9c0cc,        // 铁剑：素钢
  jingtiedao: 0xdfe6f2,     // 精铁长刀：更亮的钢，一眼看得出是更好的那把
  taomuzhang: 0x8a6a45,     // 桃木杖：木色
  xuanyuzhang: 0x6f5f8a,    // 玄玉杖：玄紫
  bujia: 0x8a7f66,          // 布甲：麻本色
  pijia: 0xa07048,          // 皮甲：皮褐
  yupei: 0x7fc8a0,          // 玉佩：青玉
  huyufu: 0xd8c47a,         // 护玉符：黄玉
  // 生活职业产物：同形必须各有色号（见 tests/dropIcon.test.ts 的撞色断言）
  zhusi: 0xd7c25a,          // 竹丝：金黄
  zhuxie: 0xa8b05a,         // 竹屑：暗黄绿
  luzha: 0xbfc9a0,          // 芦渣：灰绿
  lugao: 0xe0c070,          // 芦膏：金黄膏
  yufen: 0xb8c8d8,          // 玉粉：白青
  huichunsan: 0xe08a70,     // 回春散：赭红
  tieding: 0xc07850,        // 铁锭：亮赤
  kuangzha: 0x6f5a4a,       // 矿渣：暗褐
  yufu: 0x7fc0d8,           // 玉符：青蓝
  suiyu: 0xa8b8a0,          // 碎玉：灰青
}

/** 一件物品该用的主色。形状默认色由调用方传入 */
export function tintOf(itemId: ItemId, fallback: number): number {
  if (typeof itemId !== 'string'
    || !Object.prototype.hasOwnProperty.call(TINT_OF, itemId)) return fallback
  return TINT_OF[itemId as ItemId] ?? fallback
}

/**
 * 稀有度 → 底衬光的颜色。
 *
 * 只有三档，而且**不是按价值定的**，是按「玩家要不要立刻注意到」定：
 * 秘籍不可堆叠、每只怪最多掉一本，值得一眼看见；钱和药天天见，不需要光。
 */
const GLOW: Partial<Record<IconKind, number>> = {
  scroll: 0xffd479,
  charm: 0x9ad8ff,
  // **装备不发光**，虽然它们不可堆叠也更贵。理由是发光这一档的名额已经被
  // 六本秘籍占满了：再给八件装备加光，地上过半的东西都在闪，等于都不闪。
  // 而装备的形（刀 / 甲 / 玉）本来就和别的物件截然不同，不靠光也认得出；
  // 六本秘籍是同一个卷轴形，只能靠光和色号分。
}

/** 打造装备的底衬光：比秘籍那档更暖更亮，只给精英掉的那一档三件 */
const RARE_GLOW = 0xffb347

const GOLD = 0xd8b24a
const JADE = 0x7fc8a0
const CLAY = 0xb08556
const HIDE = 0x9a7448
const PAPER = 0xefe3c4
const CINNABAR = 0xb8382c
/** 采集物两色。草药偏黄绿、矿石偏赤褐 —— 赤铁矿字面就是赤的 */
const HERB = 0x8fbf5a
const ORE = 0xa55b40
const STEEL = 0xb9c0cc
const CLOTH = 0x8a7f66

/** 一串五铢：三枚方孔圆钱错开叠着 */
function coin(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  for (let i = 2; i >= 0; i--) {
    const cx = x + (i - 1) * 2.4
    const cy = y - i * 2.6
    g.fillStyle(shade(GOLD, 0.72), 1)
    g.fillEllipse(cx, cy, 12, 12 * Y_SCALE + 2, 12)
    g.fillStyle(litColor(GOLD, -1, -1, 0.3), 1)
    g.fillEllipse(cx, cy - 1, 11, 11 * Y_SCALE + 1, 12)
    // 方孔。五铢是方孔圆钱，这个孔是它唯一的辨识特征
    g.fillStyle(shade(GOLD, 0.34), 1)
    g.fillRect(cx - 1.6, cy - 2.4, 3.2, 3.2)
  }
}

/** 金创药：束口的葫芦，颈上一道红绳 */
function gourd(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(shade(CLAY, 0.7), 1)
  g.fillEllipse(x, y - 4, 12, 11, 12)          // 下腹
  g.fillStyle(litColor(CLAY, -1, -1, 0.32), 1)
  g.fillEllipse(x - 1.4, y - 5, 8.5, 7.5, 12)
  g.fillStyle(shade(CLAY, 0.72), 1)
  g.fillEllipse(x, y - 11, 7.5, 7, 12)         // 上腹
  g.fillStyle(litColor(CLAY, -1, -1, 0.32), 1)
  g.fillEllipse(x - 1, y - 11.5, 5, 4.5, 12)
  g.fillStyle(0x6a4a28, 1)                      // 塞
  g.fillRect(x - 2, y - 16.5, 4, 3)
  g.fillStyle(CINNABAR, 1)                      // 颈上的红绳
  g.fillRect(x - 4, y - 8.5, 8, 1.8)
}

/** 丹丸 / 胆囊：一枚圆丸带一点通透感 */
function pill(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = JADE): void {
  g.fillStyle(shade(tint, 0.62), 1)
  g.fillEllipse(x, y - 5, 12, 12, 12)
  g.fillStyle(tint, 1)
  g.fillEllipse(x, y - 5.5, 10, 10, 12)
  // 高光一点，读作有光泽的球
  g.fillStyle(mix(tint, 0xffffff, 0.65), 0.85)
  g.fillEllipse(x - 2.2, y - 7.6, 3.6, 3, 10)
}

/** 兽皮：一张摊开的皮，四角外撑 */
function hide(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = HIDE): void {
  const y0 = y - 4
  g.fillStyle(shade(tint, 0.72), 1)
  g.fillPoints([
    { x: x - 8, y: y0 - 1 }, { x: x - 3, y: y0 - 6 },
    { x: x + 3, y: y0 - 6 }, { x: x + 8, y: y0 - 1 },
    { x: x + 4, y: y0 + 4 }, { x: x - 4, y: y0 + 4 },
  ], true)
  g.fillStyle(litColor(tint, -1, -1, 0.3), 1)
  g.fillPoints([
    { x: x - 5.5, y: y0 - 1 }, { x: x - 2, y: y0 - 4.5 },
    { x: x + 1, y: y0 - 4.5 }, { x: x + 1, y: y0 + 2.5 },
    { x: x - 3, y: y0 + 2.5 },
  ], true)
  // 毛面：几道短毛
  g.lineStyle(1, shade(tint, 0.55), 0.7)
  for (let i = -1; i <= 1; i++) g.lineBetween(x + i * 3, y0 + 3.5, x + i * 3 + 1, y0 + 5.5)
}

/** 回城符：一张竖着的黄符，上面一道朱砂 */
function charm(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(shade(PAPER, 0.78), 1)
  g.fillRect(x - 4.5, y - 16, 9, 16)
  g.fillStyle(PAPER, 1)
  g.fillRect(x - 4.5, y - 16, 6, 16)
  g.fillStyle(CINNABAR, 0.9)
  g.fillRect(x - 1.2, y - 14, 2.4, 12)
  g.lineStyle(1, CINNABAR, 0.75)
  g.lineBetween(x - 3.2, y - 11, x + 3.2, y - 11)
  g.lineBetween(x - 3.2, y - 6, x + 3.2, y - 6)
}

/** 秘籍：一卷卷轴，两端露出轴头 */
function scroll(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = CINNABAR): void {
  const y0 = y - 6
  g.fillStyle(shade(PAPER, 0.74), 1)
  g.fillRect(x - 8, y0 - 4, 16, 8)
  g.fillStyle(PAPER, 1)
  g.fillRect(x - 8, y0 - 4, 16, 5)
  // 轴头：两端各一段深色木轴，比纸卷高一点
  g.fillStyle(0x6a4a28, 1)
  g.fillRect(x - 9.5, y0 - 5.5, 3, 11)
  g.fillRect(x + 6.5, y0 - 5.5, 3, 11)
  g.fillStyle(mix(0x6a4a28, 0xffffff, 0.28), 1)
  g.fillRect(x - 9.5, y0 - 5.5, 3, 2)
  g.fillRect(x + 6.5, y0 - 5.5, 3, 2)
  // 系带。**六本秘籍靠这条带子分色**：卷轴形都一样，一只怪一次掉两本
  g.fillStyle(tint, 0.95)
  g.fillRect(x - 1.4, y0 - 4.5, 2.8, 9)
}

/** 兵器：一把竖着的剑。护手那一横是它区别于「一根棍」的全部信息 */
function blade(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = STEEL): void {
  const top = y - 20
  // 剑身：左半亮、右半暗，一片薄钢才立得起来
  g.fillStyle(shade(tint, 0.7), 1)
  g.fillPoints([
    { x: x - 3, y: top + 4 }, { x: x + 3, y: top + 4 }, { x: x + 2.5, y: y - 7 }, { x: x - 2.5, y: y - 7 },
  ], true)
  g.fillStyle(tint, 1)
  g.fillPoints([
    { x: x - 3, y: top + 4 }, { x: x, y: top + 4 }, { x: x - 0.5, y: y - 7 }, { x: x - 2.5, y: y - 7 },
  ], true)
  // 剑尖
  g.fillStyle(litColor(tint, -1, -1, 0.3), 1)
  g.fillPoints([{ x: x - 3, y: top + 4 }, { x: x, y: top - 1 }, { x: x + 3, y: top + 4 }], true)
  // 护手 + 柄 + 首
  g.fillStyle(0x6a4a28, 1)
  g.fillRect(x - 6, y - 8, 12, 2.5)
  g.fillRect(x - 1.8, y - 6, 3.6, 6)
  g.fillStyle(GOLD, 0.9)
  g.fillEllipse(x, y, 6, 4, 10)
}

/** 护甲：一件短身札甲。肩线与下摆的两道横带是「甲」而不是「布」的线索 */
function armor(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = CLOTH): void {
  const top = y - 17
  g.fillStyle(shade(tint, 0.72), 1)
  g.fillPoints([
    { x: x - 9, y: top + 4 }, { x: x - 6, y: top }, { x: x + 6, y: top }, { x: x + 9, y: top + 4 },
    { x: x + 7, y: y }, { x: x - 7, y: y },
  ], true)
  g.fillStyle(tint, 1)
  g.fillPoints([
    { x: x - 9, y: top + 4 }, { x: x - 6, y: top }, { x: x, y: top }, { x: x, y: y }, { x: x - 7, y: y },
  ], true)
  // 札叶：三道横带
  g.fillStyle(shade(tint, 0.55), 0.85)
  for (let i = 0; i < 3; i++) g.fillRect(x - 8 + i * 0.6, top + 6 + i * 3.6, 16 - i * 1.2, 1.4)
  // 领口
  g.fillStyle(shade(tint, 0.4), 1)
  g.fillEllipse(x, top + 2, 7, 4, 10)
}

/** 配饰：一枚系着穗子的玉佩 */
function trinket(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = JADE): void {
  const cy = y - 11
  g.lineStyle(1.2, CINNABAR, 0.9)
  g.lineBetween(x, cy - 9, x, cy - 4)
  g.fillStyle(shade(tint, 0.7), 1)
  g.fillEllipse(x, cy, 13, 13, 14)
  g.fillStyle(tint, 1)
  g.fillEllipse(x - 1, cy - 1, 11, 11, 14)
  // 中孔。玉璧的孔是它唯一的辨识特征
  g.fillStyle(0x2a2f34, 0.85)
  g.fillEllipse(x, cy, 4, 4, 10)
  // 穗子
  g.lineStyle(1.2, CINNABAR, 0.85)
  for (let i = -1; i <= 1; i++) g.lineBetween(x + i * 2, cy + 6, x + i * 2.4, y)
}

/**
 * 草药：一束带叶的茎。竹笋与芦根共用 —— 两者都是「从地里拔出来的一把」，
 * 形上分不开也不必分，色号已经分开了（笋偏黄绿、芦根偏灰白）
 */
function herb(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = HERB): void {
  const cy = y - 10
  // 三根茎，中间那根最高
  g.lineStyle(1.6, shade(tint, 0.7), 1)
  for (const [dx, h] of [[-3.5, 9], [0, 14], [3.5, 10]] as const) {
    g.lineBetween(x + dx, cy + 6, x + dx * 1.6, cy + 6 - h)
  }
  // 叶：每根茎两片，左右错开
  g.fillStyle(tint, 1)
  for (const [dx, h] of [[-3.5, 9], [0, 14], [3.5, 10]] as const) {
    const tx = x + dx * 1.6
    const ty = cy + 6 - h
    g.fillTriangle(tx, ty, tx - 5, ty + 3, tx - 1, ty + 6)
    g.fillTriangle(tx, ty + 3, tx + 5, ty + 6, tx + 1, ty + 8)
  }
  // 根部扎起来的一道
  g.lineStyle(1.4, CINNABAR, 0.8)
  g.lineBetween(x - 4, cy + 5, x + 4, cy + 5)
}

/** 矿石：一块带棱面的石头。棱是它和丹丸（圆的）的分界 */
function ore(g: Phaser.GameObjects.Graphics, x: number, y: number, tint = ORE): void {
  const cy = y - 9
  g.fillStyle(shade(tint, 0.6), 1)
  g.fillPoints([
    { x: x - 9, y: cy + 4 }, { x: x - 5, y: cy - 6 }, { x: x + 4, y: cy - 8 },
    { x: x + 9, y: cy + 1 }, { x: x + 5, y: cy + 7 }, { x: x - 5, y: cy + 7 },
  ] as never[], true)
  // 受光的那两个面
  g.fillStyle(tint, 1)
  g.fillPoints([
    { x: x - 5, y: cy - 6 }, { x: x + 4, y: cy - 8 }, { x: x + 2, y: cy + 1 },
    { x: x - 6, y: cy + 1 },
  ] as never[], true)
  g.fillStyle(mix(tint, 0xffffff, 0.35), 1)
  g.fillTriangle(x - 5, cy - 6, x - 1, cy - 7, x - 4, cy - 1)
  // 矿脉：两道亮线
  g.lineStyle(1, mix(tint, 0xffe08a, 0.6), 0.9)
  g.lineBetween(x - 3, cy + 4, x + 3, cy - 2)
  g.lineBetween(x + 1, cy + 6, x + 6, cy + 1)
}

type ShapeFn = (
  g: Phaser.GameObjects.Graphics, x: number, y: number, tint?: number,
) => void

const DRAW: Record<IconKind, ShapeFn> = {
  coin, gourd, pill, hide, charm, scroll, blade, armor, trinket, herb, ore,
}

/** 每种形的默认色。TINT_OF 里没列的物品用它 */
const DEFAULT_TINT: Record<IconKind, number> = {
  coin: GOLD, gourd: CLAY, pill: JADE, hide: HIDE, charm: PAPER, scroll: CINNABAR,
  blade: STEEL, armor: CLOTH, trinket: JADE, herb: HERB, ore: ORE,
}

/**
 * 画一件掉落物。(x, y) 是它**落在地面上那个点**的屏幕坐标。
 * bob 是这一帧的上下浮动量（像素，正数往上）。
 */
export function drawDropIcon(
  g: Phaser.GameObjects.Graphics, itemId: ItemId, x: number, y: number, bob = 0,
): void {
  g.clear()
  // ICON_OF 是普通对象：原型链键（toString/constructor/__proto__）读出的是函数，
  // 真值判断挡不住，传给 DRAW[kind] 就会抛。和 tintOf/isRareDrop 一样查自有属性。
  const kind = (typeof itemId === 'string'
    && Object.prototype.hasOwnProperty.call(ICON_OF, itemId)
    ? ICON_OF[itemId as ItemId]
    : undefined) ?? 'pill'
  // 阴影钉在地面上，**不跟着 bob 动**。跟着动的话物件读作在平移而不是在浮
  softShadow(g, x + 1, y, 7, 0.3, 3)
  const glow = lootTier(itemId) === 'rare' ? RARE_GLOW : GLOW[kind]
  if (glow !== undefined) {
    // 底衬光：三层由外到内。用光而不是描边——六件叠在一起时描边会变成一堆彩框
    for (let i = 3; i >= 1; i--) {
      g.fillStyle(glow, 0.06 * i)
      g.fillEllipse(x, y - 6 - bob, 10 + i * 7, (10 + i * 7) * 0.7, 12)
    }
  }
  DRAW[kind](g, x, y - bob, tintOf(itemId, DEFAULT_TINT[kind]))
}

/**
 * 掉落物的三档视觉分级。原来只有「发光 / 不发光」两档，而发光名额被秘籍
 * 占满，于是**精英才掉、货郎不卖**的打造装备落到一个普通材料一模一样的档
 * ——全表最稀有的一件掉在地上毫无动静。现在给它单独一档暖光，
 * 秘籍 / 回城符仍是次一档，其余照旧不发光（「过半发光等于都不发光」不变）。
 */
export type LootTier = 'common' | 'notable' | 'rare'

// 档位只由静态的 ICON_OF / GLOW / isCrafted 决定，按 itemId 缓存一次即可。
// drawDropIcon / isRareDrop 每帧都要问同一个物品，重复的查表与原型键守卫省掉。
const TIER_CACHE = new Map<ItemId, LootTier>()

function computeLootTier(itemId: ItemId): LootTier {
  if (typeof itemId !== 'string'
    || !Object.prototype.hasOwnProperty.call(ICON_OF, itemId)) return 'common'
  if (isCrafted(itemId)) return 'rare'
  return GLOW[ICON_OF[itemId] ?? 'pill'] !== undefined ? 'notable' : 'common'
}

export function lootTier(itemId: ItemId): LootTier {
  const hit = TIER_CACHE.get(itemId)
  if (hit !== undefined) return hit
  const tier = computeLootTier(itemId)
  TIER_CACHE.set(itemId, tier)
  return tier
}

/** 这件东西该不该发光。给 GameScene 决定要不要另外加一层脉动用 */
export function isRareDrop(itemId: ItemId): boolean {
  return lootTier(itemId) !== 'common'
}

/** ICON_OF 必须覆盖 ITEMS 的每一项，运行时兜底靠上面的 ?? 'pill' */
export const ICON_COVERAGE = Object.keys(ITEMS).length

/** 一共定义了几种形。单测据此断言「每一种都真的有物品在用」，不写死数字 */
export const ICON_KINDS = Object.keys(DRAW) as IconKind[]
