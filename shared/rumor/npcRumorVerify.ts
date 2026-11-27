/**
 * 传闻核实 —— 要证实一条传闻得先收集齐哪些证据，纯数据。
 *
 * ⚠ 证据条目 demo 自创。不进协议存档。
 */
export const VERIFY: Record<string, string[]> = {
  '旧道': ['看过崖面矿脉', '问过铁匠', '到过谷壁缝'],
  '残玉': ['见过溪谷玉片', '到过旧垣墟'],
  '守字碑': ['抄过碑文', '问过守碑老人', '夜里去过碑林'],
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(VERIFY, v)

/** 核实所需证据（副本），未知给空 */
export function verifyOf(rumor: unknown): string[] {
  return has(rumor) ? VERIFY[rumor].slice() : []
}

/** 全部传闻 id */
export function verifyRumors(): string[] {
  return Object.keys(VERIFY)
}

/** 证据是否齐备 */
export function verifyWith(rumor: unknown, evidence: unknown): boolean {
  if (!has(rumor) || !Array.isArray(evidence)) return false
  const have = new Set(evidence.filter((e): e is string => typeof e === 'string'))
  return VERIFY[rumor].every((e) => have.has(e))
}

/** 是否已核实（同 verifyWith，evidence 可为数组） */
export function isVerified(rumor: unknown, evidence: unknown): boolean {
  return verifyWith(rumor, evidence)
}

/** 一行可读，未知给空串 */
export function verifyLine(rumor: unknown): string {
  if (!has(rumor)) return ''
  return `${rumor}：需 ${VERIFY[rumor].length} 份证据`
}
