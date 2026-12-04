import type { Tip } from './tipRotate'

/**
 * 按玩家当下的状态过滤小贴士。**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么要：「按 X 用金创药」这条在背包里没有药时按了也没用，留着只会让人
 * 误以为键位坏了。没有药就把它从轮换里拿掉，其余条目顺序不变。
 *
 * 有药时原样返回同一张表（不分配新数组）。坏读数（NaN、负数、Infinity）按没有药算。
 * 接线点：Hud 每帧用它代替直接读 TIPS，选出的下标也对应过滤后的表。
 */
export function relevantTips(tips: readonly Tip[], medicine: number): readonly Tip[] {
  const hasMedicine = Number.isFinite(medicine) && medicine > 0
  if (hasMedicine) return tips
  return tips.filter((t) => t.id !== 'medicine')
}
