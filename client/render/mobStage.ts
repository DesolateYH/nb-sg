/**
 * 怪物**表现层**的纯数据守门与派生。node 可单测，不依赖 Phaser/DOM。
 *
 * shared/sim.ts 的 stepMob 早就在服务端挡过原型链脏 type（`MOBS['toString']`
 * 是真值函数，裸读会把 NaN 写进坐标）。但客户端画怪时仍是 `MOBS[net.type]`
 * 裸读：坏存档 / 旧快照把这种 type 送过来时，cfg.tint / cfg.shape 都是
 * undefined，怪要么凭空消失，要么把 NaN 喂给 Graphics。渲染层用这里同一口径。
 */

import { MOBS, type MobConfig } from '../../shared/mobs'
import type { MobType } from '../../shared/types'

/**
 * 未知怪种的兜底配置。**demo 自创的表现参数**，不是官方数据：
 * 只用来让画法拿到一组安全数值，不代表任何真实怪物。
 */
export const MOB_FALLBACK: MobConfig = {
  type: 'zhuyeqing',
  name: '未知',
  level: 0,
  maxHp: 0,
  atk: 0,
  speed: 0,
  exp: 0,
  senseRange: 0,
  attackRange: 0,
  attackCd: 0,
  tint: 0x9a9a9a,
  shape: 'snake',
  rw: 30,
  rh: 20,
  drops: [],
}

/**
 * 按 type 取渲染配置。合法怪种返回原对象（不拷贝，保持既有画法不变），
 * 原型链键 / 未知字符串 / 非字符串一律返回兜底。
 */
export function mobConfigOf(type: unknown): MobConfig {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) {
    return MOB_FALLBACK
  }
  const cfg: unknown = MOBS[type as MobType]
  return cfg && typeof cfg === 'object' ? cfg as MobConfig : MOB_FALLBACK
}
