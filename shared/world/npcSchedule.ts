/**
 * NPC 日程 —— 三名村 NPC 的「这会儿在哪儿」按 tick 在三个地点间轮转（纯叙事）。
 *
 * 为什么要做：NPC 木桩似地站在原地，让玩家觉得世界是静止的。日程层给每人的行踪一个
 * 说法——货郎去溪谷进货、铁匠去崖边看矿、告示牌那边去碑林抄字。**不改变实际位置、不进
 * 协议**，只是「他这会儿不在摊上，去了哪里」的叙事解释，两端从同一 tick 现算同值。
 *
 * ⚠ 三档日程、周期与文案是 demo 自创（官方无 NPC 日程）。
 */
export const SCHEDULE_NPCS: readonly string[] = ['huolang', 'tiejiang', 'xuanshangpai'] as const

/** 每档 100 秒 = 2000 tick。demo 自创 */
export const SCHEDULE_PERIOD = 2000

interface Slot {
  place: string
  text: string
}

const SLOTS: Record<string, readonly Slot[]> = {
  huolang: [
    { place: '货郎摊', text: '在摊后理货，见你过来就招呼。' },
    { place: '潏水湾', text: '趁晴天去溪谷进了批芦根，摊上暂时没人。' },
    { place: '望竹台', text: '上望竹台看竹海，说要挑几根好笋。' },
  ],
  tiejiang: [
    { place: '铁匠炉', text: '炉火正旺，锤声不停。' },
    { place: '赤铁崖', text: '去崖面看矿脉，炉子封了火。' },
    { place: '断阙门', text: '在古迹带看那半边汉阙，说要学它的形制。' },
  ],
  xuanshangpai: [
    { place: '告示板', text: '在板前翻告示，见谁路过就念两句。' },
    { place: '残碑林', text: '去碑林抄碑上的字，木牌这会儿没人管。' },
    { place: '听溪亭', text: '在亭子里避风，顺手把告示重贴了一遍。' },
  ],
}

export function npcWhereabouts(npcId: unknown, tick: number): { place: string; text: string } | null {
  if (typeof npcId !== 'string' || !Object.prototype.hasOwnProperty.call(SLOTS, npcId)) return null
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return null
  const slot = Math.floor(tick / SCHEDULE_PERIOD) % SLOTS[npcId].length
  const row = SLOTS[npcId][slot]
  return { place: row.place, text: row.text }
}
