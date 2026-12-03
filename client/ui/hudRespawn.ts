/**
 * 倒下时 HUD 那一行的复活读数。**纯函数**，不碰 Phaser。
 *
 * 协议里 respawn 是「死亡时的复活倒计时（秒）；活着时为 0」。头顶标签已经印
 * 「Ns 后复活」，这里照同一写法放到左上固定位置，让玩家不用在画面中央找字。
 * 活着返回空串，由调用方把这一行让给小贴士。
 */
export function respawnText(dead: boolean, respawn: number): string {
  if (dead !== true) return ''
  if (!Number.isFinite(respawn) || respawn <= 0) return '已倒下'
  return `已倒下，${respawn.toFixed(1)}s 后复活`
}
