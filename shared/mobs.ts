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

/** 8 个固定刷新点，沿主地面从左到右铺开，等级由低到高 */
export const MOB_SPAWNS: SpawnPoint[] = [
  { id: 'm1', type: 'zhuyeqing', x: 350, y: GROUND_TOP, patrolMin: 300, patrolMax: 480 },
  { id: 'm2', type: 'zhuyeqing', x: 620, y: GROUND_TOP, patrolMin: 560, patrolMax: 740 },
  { id: 'm3', type: 'xiaomihou', x: 900, y: GROUND_TOP, patrolMin: 840, patrolMax: 1020 },
  { id: 'm4', type: 'zhuyeqing', x: 1250, y: GROUND_TOP, patrolMin: 1180, patrolMax: 1400 },
  { id: 'm5', type: 'xiaomihou', x: 1600, y: GROUND_TOP, patrolMin: 1520, patrolMax: 1760 },
  { id: 'm6', type: 'hongdiao', x: 1950, y: GROUND_TOP, patrolMin: 1880, patrolMax: 2100 },
  { id: 'm7', type: 'xiaomihou', x: 2300, y: GROUND_TOP, patrolMin: 2220, patrolMax: 2450 },
  { id: 'm8', type: 'hongdiao', x: 2700, y: GROUND_TOP, patrolMin: 2600, patrolMax: 2850 },
]
