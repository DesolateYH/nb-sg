import { MOB_H, VIEW_H } from './constants'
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
  drops: DropEntry[]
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
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 10, max: 20 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'xiaoducang', chance: 0.4 },
      { itemId: 'qingshedan', chance: 0.15 },
      { itemId: 'mj_zhenyuanruti', chance: 0.05 },
    ],
  },
  xiaomihou: {
    type: 'xiaomihou', name: '小猕猴', level: 2,
    maxHp: 60, atk: 7, speed: 90, exp: 35,
    senseRange: 200, attackRange: 44, attackCd: 1.2,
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
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 20, max: 40 },
      { itemId: 'dongwupi', chance: 0.3 },
      { itemId: 'diaopi', chance: 0.2 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'mj_kuangyanyong', chance: 0.05 },
    ],
  },
}

export interface SpawnPoint {
  id: string
  type: MobType
  x: number
  y: number
  patrolMin: number
  patrolMax: number
}

const GROUND_TOP = VIEW_H - 80 - MOB_H

/**
 * 8 个固定刷新点，沿主地面从左到右铺开，等级由低到高，与三段地貌对应：
 * 竹叶青在竹林坡、小猕猴在溪谷、红貂在古迹。原作里这三种怪同图共存，
 * 分段只是让新手一路向右走时难度递增。
 *
 * 数量必须等于 MOB_COUNT（tests/sim.mob.test.ts 断言这一点）。
 * m1 的巡逻区间刻意压在 P1（420~720）正下方，
 * 让 tests/sim.jump.test.ts 那条「怪穿过单向平台底下不被顶起」的测试真的覆盖到场景。
 */
export const MOB_SPAWNS: SpawnPoint[] = [
  // 竹林坡
  { id: 'm1', type: 'zhuyeqing', x: 450, y: GROUND_TOP, patrolMin: 380, patrolMax: 620 },
  { id: 'm2', type: 'zhuyeqing', x: 900, y: GROUND_TOP, patrolMin: 820, patrolMax: 1060 },
  { id: 'm3', type: 'zhuyeqing', x: 1250, y: GROUND_TOP, patrolMin: 1160, patrolMax: 1380 },
  // 溪谷木栈
  { id: 'm4', type: 'xiaomihou', x: 1650, y: GROUND_TOP, patrolMin: 1560, patrolMax: 1760 },
  { id: 'm5', type: 'xiaomihou', x: 2150, y: GROUND_TOP, patrolMin: 2050, patrolMax: 2300 },
  { id: 'm6', type: 'xiaomihou', x: 2650, y: GROUND_TOP, patrolMin: 2540, patrolMax: 2800 },
  // 古迹残垣
  { id: 'm7', type: 'hongdiao', x: 3150, y: GROUND_TOP, patrolMin: 3050, patrolMax: 3320 },
  { id: 'm8', type: 'hongdiao', x: 3700, y: GROUND_TOP, patrolMin: 3560, patrolMax: 3900 },
]
