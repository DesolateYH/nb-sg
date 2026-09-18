import type { SavedProfile } from '../../shared/domain/player/profile'

/**
 * 角色存档的读写口子。**只有这两件事，没有 SQL。**
 *
 * 保存协调（server/application/saveCoordinator.ts）依赖的是这个接口而不是
 * `Store`：写盘失败后重试、离线待保存、停机收尾这几条规则要能在不开数据库的
 * 情况下验证 —— 注入一个「save 永远抛异常」的替身，才测得出「第一次失败之后
 * 下一周期还会再试」。依赖具体类的话，这些场景只能靠真的把磁盘弄坏来复现。
 *
 * `token` 是角色凭据，也是 `players.id` 那一列实际存的东西（见 CLAUDE.md 与
 * 方案第 3.2 节）。它和连接期生成的 `PlayerState.id` 是两个语义，
 * 不能因为都叫 id 就混用，所以这里的形参名写 `token`。
 */
export interface ProfileRepository {
  load(token: string): SavedProfile | null
  save(token: string, profile: SavedProfile): void
}
