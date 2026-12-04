/**
 * 菜单里三本「志」读数的可见入口，集中在这一处定义。
 *
 * 「志」是驿站页 / 组队页里的一行读数，不是顶部页签。数据与面板代码
 * （menuCatalogBridge / worldAlmanac / socialOrphanPanel / miscOrphanPanel）
 * 原样保留，只把入口先全部隐藏。要放出某一本，只改下面的 SHOWN，
 * 不动 Menu 的渲染。
 */
export type CatalogKind = 'world' | 'social' | 'misc'

const NAMES: Record<CatalogKind, string> = {
  world: '九域志',
  social: '江湖志',
  misc: '万象志',
}

/** 当前玩家可见的志。三本入口暂全部隐藏，所以是空集 */
const SHOWN: ReadonlySet<CatalogKind> = new Set<CatalogKind>()

export function catalogEntryVisible(kind: CatalogKind): boolean {
  return SHOWN.has(kind)
}

/** 玩家当前能看到的志名 */
export function visibleCatalogNames(): string[] {
  return (Object.keys(NAMES) as CatalogKind[])
    .filter((k) => SHOWN.has(k))
    .map((k) => NAMES[k])
}
