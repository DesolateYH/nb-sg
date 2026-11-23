/**
 * NPC 传闻链 —— 每名村 NPC 手里有三段递进的传闻，听得越多、故事越深。
 *
 * 为什么要做：对话树让台词随等级变，好感让关系随次数变，但玩家「反复找同一个人说话」
 * 还缺一条能积累的内容线。传闻链把三段消息串起来——第一段是风闻，第二段是细节，
 * 第三段指向世界里的真实地点，让聊天成为探索的线索来源。纯数据，不进协议与存档。
 *
 * ⚠ 全部传闻是 demo 自创（官方无传闻系统）。
 */
export const RUMOR_NPCS: readonly string[] = ['huolang', 'xuanshangpai', 'tiejiang'] as const

const RUMORS: Record<string, readonly string[]> = {
  huolang: [
    '听说古迹带的断墙底下埋着玉，不值钱，但好看。',
    '溪谷的筏工说，上游冲下来的残玉是旧垣墟那边的东西。',
    '残碑林里有块碑刻着「守」字，铁匠说那底下有旧道。',
  ],
  xuanshangpai: [
    '告示上最远的活儿在乱石岗，接之前先掂量掂量。',
    '六只守关精英贴着谷壁站，据说是给一条旧道站岗。',
    '有人从谷壁缝里挤出去过，回来说外面还有路——只是没人敢再试。',
  ],
  tiejiang: [
    '赤铁矿只有乱石岗出，别处的红石头炼不出好铁。',
    '崖面那片暗红是矿脉，我打的兵器全靠它。',
    '矿下那条旧道通到谷外，精英守的就是它——我年轻时见过一回。',
  ],
}

function isNpc(id: unknown): id is string {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(RUMORS, id)
}

function safeIndex(i: number): number {
  return Number.isInteger(i) && i >= 0 ? i : -1
}

export function rumorChain(id: unknown): string[] {
  if (!isNpc(id)) return []
  return RUMORS[id].map((r) => r)
}

export function rumorOf(id: unknown, index: number): string {
  if (!isNpc(id)) return ''
  const i = safeIndex(index)
  return i >= 0 && i < RUMORS[id].length ? RUMORS[id][i] : ''
}

export function nextRumor(id: unknown, heardCount: number): string {
  if (!isNpc(id)) return ''
  const n = safeIndex(heardCount)
  const chain = RUMORS[id]
  return n >= 0 && n < chain.length ? chain[n] : ''
}
