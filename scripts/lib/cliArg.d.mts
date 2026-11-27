/**
 * 三个脚本共用的 argv 取值（兼容 `--flag value` 与 `--flag=value`）。
 * 没给值时给 fallback；给了 flag 但没给值（或下一个又是 flag）时返回 true。
 */
export function argValue<T = null>(
  argv: readonly unknown[] | null | undefined,
  name: string,
  fallback?: T,
): string | boolean | T

/** 按 names 顺序回显实际给出的 flag，统一渲染成 `--flag=value`。 */
export function argEcho(
  argv: readonly unknown[] | null | undefined,
  names: readonly unknown[] | null | undefined,
): string
