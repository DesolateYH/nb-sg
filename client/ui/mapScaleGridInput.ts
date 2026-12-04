/**
 * 玩家手打的格号规整：「b 4」「 B4 」→「B4」。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：格号是玩家之间报点的口令，打字时大小写和空格很随意。
 * 规整后再交给 gridCenter 反查中心点；mapScaleGrid 的 gridCenter 本身只认标准写法，不改它。
 *
 * 口径：字母 A-H、数字 1-8（与 mapScaleGrid 的 8×8 格一致），中间允许空白，其余一律 null。
 * ⚠ 计划调用方：地图搜索 / 聊天命令，目前尚无输入框，暂未接线。
 */

const TYPED = /^([A-Ha-h])\s*([1-8])$/

/** 规整出标准格号（如 "B4"）；不是字符串或格式不合法返回 null */
export function parseGridInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const m = TYPED.exec(raw.trim())
  if (!m) return null
  return `${m[1].toUpperCase()}${m[2]}`
}
