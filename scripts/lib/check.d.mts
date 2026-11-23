export interface Checker {
  check(label: string, ok: boolean, detail?: string): boolean
  readonly failed: number
  readonly failures: string[]
}
export function createChecker(log?: (line: string) => void): Checker
