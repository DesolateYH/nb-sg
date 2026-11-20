import type { Terrain } from './map'

/**
 * 四带出发提示 —— 「去这一带该带什么、要注意什么」。
 *
 * 全屏地图告诉玩家四带产什么、出什么怪、推荐几级，但决定出门时还差一句
 * 「带够药了吗」。这里给每带一句行前提示，供地图/悬赏页复用：内带提醒
 * 竹叶青的毒，外带提醒守关精英那一记躲得开的重击。
 *
 * ⚠ 文案是 demo 自创：官方没有这套提示系统，措辞只求读一句就知道该备什么。
 */

export const ZONE_PREP_HINT: Record<Terrain, string> = {
  bamboo: '竹叶青咬中会上毒，带瓶金创药更稳',
  creek: '小猕猴成群，单挑别一次拉太多',
  ruins: '残墙里红貂最凶，血量低了就回',
  scree: '守关精英会蓄力重击，看见红圈就走开',
}

/** 这一带的行前提示。未知地带 / 原型链键 / 非字符串返回空串 */
export function zonePrepHint(t: Terrain): string {
  if (typeof t !== 'string' || !Object.prototype.hasOwnProperty.call(ZONE_PREP_HINT, t)) return ''
  return ZONE_PREP_HINT[t]
}

/** 按内到外四行返回，供 UI 直接铺开 */
export function zonePrepHints(): { terrain: Terrain; hint: string }[] {
  const order: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']
  return order.map((terrain) => ({ terrain, hint: ZONE_PREP_HINT[terrain] }))
}
