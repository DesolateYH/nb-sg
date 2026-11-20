/**
 * 连杀播报的**文案**：纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：连杀是玩家一时爽的点，可只对 2~4 连给词（官方游戏惯用的短词），
 * 再多就不显示了 —— 因为连杀计时窗口一旦拉长，5 连以上就是挂机刷怪，
 * 播出来反而廉价。词表是 demo 自创（官方没有连杀播报）。
 */
const WORDS: Record<number, string> = {
  2: '双杀',
  3: '三连杀',
  4: '四连杀',
}

export function killStreakText(n: number): string {
  if (!Number.isFinite(n)) return ''
  return WORDS[Math.floor(n)] ?? ''
}
