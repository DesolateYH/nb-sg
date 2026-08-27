import type { StatusApply } from './status'
import type { ItemId, MobType } from './types'

export interface DropEntry {
  itemId: ItemId
  chance: number
  min?: number
  max?: number
}

export interface MobConfig {
  type: MobType
  name: string
  level: number
  maxHp: number
  atk: number
  speed: number
  exp: number
  senseRange: number
  attackRange: number
  attackCd: number
  /**
   * 攻击命中时给玩家挂的状态。**全部 demo 自创**——怪物数值官方缺
   * （考据文档 §5 第 2 条），等补上考据再校准。
   */
  applies?: StatusApply[]
  drops: DropEntry[]
  /**
   * 渲染用。**碰撞半径始终是 MOB_R，与这三个字段无关**——
   * 形体只影响画面，判定还是圆。
   *
   * tint 按名字取色：竹叶青字面就是竹叶的青，是条绿蛇；
   * 之前三种怪共用一个红色，属于还原错误。
   * shape 决定画什么细节：蛇是低平的，猴貂是立着的。
   */
  tint: number
  shape: 'snake' | 'monkey' | 'marten'
  /** 渲染尺寸（宽 × 高）。蛇要矮长，兽类要立起来 */
  rw: number
  rh: number
}

/**
 * 三种怪与掉落全部取自《QQ三国》巴郡东郊。
 * 秘籍的掉落归属是 demo 重排过的（见 spec 第 15 节第 2 条），
 * 其中只有「红貂掉狂炎涌秘籍」与原作一致。
 */
export const MOBS: Record<MobType, MobConfig> = {
  zhuyeqing: {
    type: 'zhuyeqing', name: '竹叶青', level: 1,
    maxHp: 40, atk: 5, speed: 60, exp: 20,
    senseRange: 200, attackRange: 44, attackCd: 1.4,
    // 它是蛇，咬中上毒。三个数（mag 3 / duration 6 / 目录里的 interval 3）
    // **全是 demo 自创**：atk 5、1 级玩家 90~160 血，中毒 3/跳 × 2 跳 = 6，
    // 略多于一次咬击 —— 做「被蛇咬要留意」的量级，不做致死威胁。
    // 它的掉落表里本来就有小毒囊，上毒在原有设定里接得上，不是新造的设定
    applies: [{ id: 'zhongdu', duration: 6, mag: 3 }],
    tint: 0x6aa83c, shape: 'snake', rw: 42, rh: 18,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 10, max: 20 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'xiaoducang', chance: 0.4 },
      { itemId: 'qingshedan', chance: 0.15 },
      { itemId: 'mj_zhenyuanruti', chance: 0.05 },
      { itemId: 'mj_lingmaijieluo', chance: 0.05 },
    ],
  },
  xiaomihou: {
    type: 'xiaomihou', name: '小猕猴', level: 2,
    maxHp: 60, atk: 7, speed: 90, exp: 35,
    senseRange: 200, attackRange: 44, attackCd: 1.2,
    tint: 0x9c7b4f, shape: 'monkey', rw: 30, rh: 34,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 15, max: 30 },
      { itemId: 'dongwupi', chance: 0.4 },
      { itemId: 'huichengfu', chance: 0.2 },
      { itemId: 'mj_jiandangbahuang', chance: 0.05 },
      { itemId: 'mj_bawangfu', chance: 0.05 },
    ],
  },
  hongdiao: {
    type: 'hongdiao', name: '红貂', level: 3,
    maxHp: 80, atk: 9, speed: 110, exp: 50,
    senseRange: 200, attackRange: 44, attackCd: 1.1,
    tint: 0xb85c33, shape: 'marten', rw: 40, rh: 24,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 20, max: 40 },
      { itemId: 'dongwupi', chance: 0.3 },
      { itemId: 'diaopi', chance: 0.2 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'mj_kuangyanyong', chance: 0.05 },
      { itemId: 'mj_jianzhen', chance: 0.05 },
    ],
  },
}

/**
 * 守关精英**额外**滚的一张表，普通怪不滚。
 *
 * 装备本来只有货郎那一条来路（掉落表里一件都没有），于是「打怪」和「变强」
 * 之间仍然只连着经验条与钱。给精英一条掉装备的路，「往边上走」就多一个理由，
 * 也让地上第一次会出现刀 / 甲 / 玉三种图标。
 *
 * 只出 1~3 级那四件：6 级那档留给货郎，不然攒钱买装备这条路会被掉落顶掉。
 * 期望约 0.44 件/次，配合精英本身十秒的重生间隔，不至于几分钟就穿满。
 */
export const ELITE_DROPS: DropEntry[] = [
  { itemId: 'tiejian', chance: 0.12 },
  { itemId: 'taomuzhang', chance: 0.12 },
  { itemId: 'bujia', chance: 0.12 },
  { itemId: 'yupei', chance: 0.08 },
]

export interface SpawnPoint {
  id: string
  type: MobType
  /** 巡逻圆的圆心。怪的初始位置在圆上（相位 0，即圆心正右方 PATROL_RADIUS 处） */
  x: number
  y: number
  /** 守关精英。数值吃 ELITE 的乘数，掉落表滚两遍，见下 */
  elite?: true
}

/**
 * 守关精英的乘数。
 *
 * 为什么要有这个东西：谷壁、界碑、小地图三轮之后，地图的**边**能读出来了，
 * 但**没有任何理由走到那儿**。外环最强的红貂 3 级、80 血，站在中心村门口
 * 也能刷；越往外走收益完全不变，那三环递增就只是个说法。精英是那个理由。
 *
 * ⚠ 乘数是 demo 自创（怪物数值本来就缺考据，见 §5 第 2 条）。定的量级是：
 * 血 ×4（80 → 320，一个 1 级剑侍打不动，得先练几级）、伤 ×1.8（9 → 16，
 * 挨三下就该跑）、经验 ×3.5、五铢 ×3、掉落表滚两遍。
 * 「打一只精英 ≈ 打三四只普通怪，但要先够得着」是这套数值想表达的关系。
 */
export const ELITE = { hp: 4, atk: 1.8, exp: 3.5, wuzhu: 3 } as const

/** 精英的血上限。**取整**：半点血在血条上读不出来，也让「打了几下」算不准 */
export function eliteHpOf(type: MobType, elite: boolean): number {
  return elite ? Math.round(MOBS[type].maxHp * ELITE.hp) : MOBS[type].maxHp
}

export function eliteAtkOf(type: MobType, elite: boolean): number {
  return elite ? Math.round(MOBS[type].atk * ELITE.atk) : MOBS[type].atk
}

/**
 * 31 个固定刷新点（25 普通 + 6 守关精英），按同心难度铺开：
 * 内环竹叶青、中环小猕猴、外环红貂。
 * 原作里这三种怪同图共存，分环只是让新手从中心村往外走时难度递增。
 *
 * **整份是 scripts/genmap.mjs 跑出来的**，连同 BAJUN_EAST.obstacles ——
 * 两者是一起验证过的，三条硬约束见 shared/map.ts 上方注释与 tests/map.test.ts。
 * 手动挪某一个点很容易让「巡逻圆全程可通行」那条挂掉（任何障碍表面到这里的
 * 距离必须 > 190），也很容易和邻近刷怪点的巡逻圆叠上。要改就改生成器里的
 * SPEC 表再重跑，别直接改这份字面量。数量必须等于 MOB_COUNT。
 *
 * 精英一律**顶在 cap 上**，也就是贴着谷壁（离图边正好 210）：
 * 它们是「往外走的理由」，缩在带子中间就没有那个理由了。
 */
export const MOB_SPAWNS: SpawnPoint[] = [
  { id: 'm1', type: 'zhuyeqing', x: 1501, y: 2591 },  // 距中心 919
  { id: 'm2', type: 'zhuyeqing', x: 3107, y: 1923 },  // 距中心 853
  { id: 'm3', type: 'zhuyeqing', x: 2543, y: 3020 },  // 距中心 636
  { id: 'm4', type: 'zhuyeqing', x: 2295, y: 1546 },  // 距中心 860
  { id: 'm5', type: 'zhuyeqing', x: 2020, y: 2837 },  // 距中心 579
  { id: 'm6', type: 'zhuyeqing', x: 2983, y: 2635 },  // 距中心 629
  { id: 'm7', type: 'zhuyeqing', x: 2081, y: 2271 },  // 距中心 344
  { id: 'm8', type: 'zhuyeqing', x: 2983, y: 3174 },  // 距中心 969
  { id: 'm9', type: 'xiaomihou', x: 1594, y: 1290 },  // 距中心 1372
  { id: 'm10', type: 'xiaomihou', x: 4020, y: 2958 },  // 距中心 1713
  { id: 'm11', type: 'xiaomihou', x: 1987, y: 4057 },  // 距中心 1708
  { id: 'm12', type: 'xiaomihou', x: 2866, y: 967 },  // 距中心 1507
  { id: 'm13', type: 'xiaomihou', x: 987, y: 3183 },  // 距中心 1615
  { id: 'm14', type: 'xiaomihou', x: 3719, y: 2144 },  // 距中心 1344
  { id: 'm15', type: 'xiaomihou', x: 2874, y: 3465 },  // 距中心 1166
  { id: 'm16', type: 'xiaomihou', x: 993, y: 2202 },  // 距中心 1421
  { id: 'm17', type: 'hongdiao', x: 656, y: 1965 },  // 距中心 1797
  { id: 'e1', type: 'hongdiao', x: 210, y: 1236, elite: true },  // 距中心 2480
  { id: 'm18', type: 'hongdiao', x: 940, y: 1085 },  // 距中心 1965
  { id: 'e4', type: 'hongdiao', x: 867, y: 210, elite: true },  // 距中心 2673
  { id: 'm19', type: 'hongdiao', x: 3002, y: 653 },  // 距中心 1848
  { id: 'e2', type: 'hongdiao', x: 3822, y: 210, elite: true },  // 距中心 2611
  { id: 'm20', type: 'hongdiao', x: 3833, y: 1063 },  // 距中心 1960
  { id: 'e6', type: 'hongdiao', x: 4590, y: 1332, elite: true },  // 距中心 2437
  { id: 'm21', type: 'hongdiao', x: 4078, y: 4020 },  // 距中心 2332
  { id: 'e3', type: 'hongdiao', x: 3768, y: 4590, elite: true },  // 距中心 2582
  { id: 'm22', type: 'hongdiao', x: 2891, y: 4006 },  // 距中心 1679
  { id: 'm25', type: 'hongdiao', x: 2467, y: 4325 },  // 距中心 1926
  { id: 'm23', type: 'hongdiao', x: 740, y: 4180 },  // 距中心 2434
  { id: 'e5', type: 'hongdiao', x: 210, y: 4173, elite: true },  // 距中心 2818
  { id: 'm24', type: 'hongdiao', x: 481, y: 3508 },  // 距中心 2216
]
