/**
 * 夜话 —— 三名村 NPC 在五个夜间时辰才会说的私话。
 *
 * 为什么要做：白天的话是给所有人的，夜里的话才是给「还没睡的旅人」的。时辰已从 tick
 * 派生出来（shared/world/shichen），夜话层挂上去：戌时说收摊、子时说旧道、寅时说天快亮。
 * 纯文案，两端按同一时辰现算同值，不进协议、不进存档。
 *
 * ⚠ 全部夜话是 demo 自创（官方无昼夜对话系统）。
 */
import { SHICHEN } from './shichen'

export interface NightLine {
  shichen: string
  text: string
}

const NIGHTS: readonly string[] = SHICHEN.filter((s) => s.isNight).map((s) => s.name)

const LINES: Record<string, Record<string, string>> = {
  huolang: {
    '戌时': '天要黑了，摊子该收了——不过你要买药，我还能再点一盏灯。',
    '亥时': '夜里没人来，我正好把账本理一理。',
    '子时': '夜半最静，偶尔能听见谷壁那边有石头滚。',
    '丑时': '这个时辰还醒着的人，不是赶路就是有心事。',
    '寅时': '快亮了，竹叶上的露水该下来了。',
  },
  xuanshangpai: {
    '戌时': '告示牌夜里没人看，字被露水洇开了一点。',
    '亥时': '夜里风大，木牌晃得咯吱响，听着像有人在看。',
    '子时': '半夜常有人路过木牌，站着看很久又不接活。',
    '丑时': '我守着这牌子，倒像是替夜里的人留个念想。',
    '寅时': '天一亮，告示又该换新的了。',
  },
  tiejiang: {
    '戌时': '炉子封了火，余温还能烘一烘手。',
    '亥时': '夜里打铁不合适，火星子招人。',
    '子时': '夜深了，矿脉里的红在暗处反而看得清。',
    '丑时': '我年轻时守过夜，听见旧道深处有脚步。',
    '寅时': '风一起，该准备开炉了。',
  },
}

const isNpc = (id: unknown): id is string => typeof id === 'string' && Object.prototype.hasOwnProperty.call(LINES, id)

export function isNightShichen(name: unknown): boolean {
  return typeof name === 'string' && NIGHTS.includes(name)
}

export function nightLine(npcId: unknown, shichen: unknown): string {
  if (!isNpc(npcId) || !isNightShichen(shichen)) return ''
  return LINES[npcId][shichen as string] ?? ''
}

export function nightTalkFor(npcId: unknown): NightLine[] {
  if (!isNpc(npcId)) return []
  return NIGHTS.map((s) => ({ shichen: s, text: LINES[npcId][s] }))
}
