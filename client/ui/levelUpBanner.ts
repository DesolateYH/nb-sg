/**
 * 升级播报文案。**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么要：升级那一刻屏幕上有一次横幅，可现在只写「Lv.5」—— 玩家不知道
 * 这一级解锁了什么招式。把新解锁的招式名带上（从招式表现算后传进来），
 * 「Lv.5 · 剑荡八荒」让升级这一下有具体的期待。
 *
 * ⚠ demo 自创：官方升级提示没有这套文案，且招式按等级解锁是 demo 机制。
 */
export function levelUpBannerText(
  level: number, unlocks: readonly string[] | null,
): string {
  // 等级从 1 起（和 skillInfo.nextUnlockOf 的 level<1 拒绝口径一致）
  if (!Number.isFinite(level) || level < 1) return ''
  const lv = `升级！ Lv.${Math.floor(level)}`
  if (!Array.isArray(unlocks) || unlocks.length === 0) return lv
  const names = unlocks.filter((s): s is string => typeof s === 'string' && s.length > 0)
  return names.length === 0 ? lv : `${lv} · ${names.join('、')}`
}
