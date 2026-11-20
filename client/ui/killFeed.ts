/**
 * 击杀播报那一行的**文案**：纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：混战里打死一只怪，屏幕上飘一堆伤害数字，可「是谁打的、打了什么」
 * 得靠一行短播报才读得出来；精英更是该说清「这是守关的」。抽成纯函数后
 * 文案只在一处，列表里几条共用同一套说法。
 *
 * 措辞与「守关精英」前缀都是 demo 自创（官方没有击杀播报文案表）。
 */
export interface KillEvent {
  killer: string
  target: string
  elite: boolean
  /** 击杀者是玩家（true）还是怪（false）—— 换「击败 / 击杀」措辞 */
  byPlayer: boolean
}

/** 昵称是空白（切磋那一路）时用「某」顶上，不画一个光秃秃的空格 */
const name = (s: unknown): string =>
  typeof s === 'string' && s.trim().length > 0 ? s.trim() : '某'

export function killFeedLine(ev: KillEvent): string {
  if (!ev || typeof ev !== 'object') return ''
  const target = ev.elite === true ? `守关精英·${name(ev.target)}` : name(ev.target)
  // byPlayer 决定措辞：玩家击杀说「击败」，怪击杀玩家说「击杀」
  const verb = ev.byPlayer === true ? '击败' : '击杀'
  return `${name(ev.killer)} ${verb} ${target}`
}
