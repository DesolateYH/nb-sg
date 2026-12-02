/**
 * 菜单三本「志」的懒加载桥。
 *
 * 原来 Menu.ts 静态 import 三个面板，把 world/social/misc 三张上千条
 * 的目录一起塞进入口 chunk（gzip 983KB）。这里改成按页签真正打开时
 * 才 `import()`：入口不再解析这些表，首次读到那一行时先给空串，
 * chunk 到货后 10Hz 的下一次重绘自然补上。
 *
 * 纯加载/缓存逻辑，不碰 DOM；画法仍在 Menu.ts。
 */
type LineFn = (n: unknown, nowMs: number) => string
type CatalogKind = 'world' | 'social' | 'misc'

const cache = new Map<CatalogKind, LineFn>()
const pending = new Map<CatalogKind, Promise<void>>()

function load(kind: CatalogKind): Promise<void> {
  const hit = pending.get(kind)
  if (hit) return hit
  const job: Promise<void> = (
    kind === 'world' ? import('./worldAlmanac').then((m) => m.worldAlmanacLine)
      : kind === 'social' ? import('./socialOrphanPanel').then((m) => m.socialOrphanLine)
        : import('./miscOrphanPanel').then((m) => m.miscOrphanLine)
  ).then((line) => { cache.set(kind, line) }).catch(() => {})
  pending.set(kind, job)
  return job
}

/** 触发某本志的异步加载；重复调用只加载一次 */
export function preloadMenuCatalog(kind: CatalogKind): Promise<void> {
  return load(kind)
}

/** 未加载/坏分类给空串，永不抛错 */
export function menuCatalogLine(kind: CatalogKind, n: unknown, nowMs: number): string {
  const f = cache.get(kind)
  return f ? f(n, nowMs) : ''
}
