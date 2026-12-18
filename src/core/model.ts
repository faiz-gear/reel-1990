export interface Hero {
  name: string
  seed: string
  o: number
  f: number
  gift: number
  quest: number
  mode: number
  begin: number
  danger?: number
  free?: number
  approach?: number
  challenge?: number
  memory?: number
  opening?: number[]
  echo?: { name: string; seed: string; f: number; trade?: number }
  from?: { name: string; seed: string; f: number; mainTrade?: number; trade?: number }
}

export interface Choice {
  l: string
  desc: string
  e: { cash?: number; energy?: number; edu?: number; [effect: string]: unknown }
  need?: string
  reply?: string
}

export interface Story {
  ref: string
  t: string
  b: string
  choices: Choice[]
}

export interface LogEntry {
  d: string
  a: number
  t: string
  b: string
  pic: string
  major: boolean
}

export interface Life extends Hero {
  runid: string
  view: string
  periodStart?: Record<string, number>
  focus: number
  serial: number
  skills: number[]
  style: string[]
  items: number[]
  flags: Record<string, number | boolean | undefined>
  people: { name: string; id: number; gone: boolean }[]
  city: string
  visits: string[]
  flash: string[]
  a: number
  m: number
  born: number
  done: boolean
  cash: number
  energy: number
  story: Story | null
  result: { t: string; b: string; fx: string[]; story: string } | null
  log: LogEntry[]
  [key: string]: unknown
}

export interface Library {
  xp: number
  runs: { name: string; f: number; seed: string; mainTrade: number; cast?: { trade: number }[] }[]
  seen: string[]
  forks: Life[]
  unlock: string[]
}

export interface Progress {
  slot: number
  g: Life | null
  forks: Life[]
  meta: Library
}

export type Snapshot<T> = T extends object ? { readonly [K in keyof T]: Snapshot<T[K]> } : T

export interface Simulation extends Progress {
  origins: unknown[]
  gifts: unknown[]
  times: number[]
  challenges: unknown[]
  start(hero: Hero): void
  processMail(): void
  check(): void
  blocked(choice: Choice): string
  decide(index: number, field?: number): void
}
