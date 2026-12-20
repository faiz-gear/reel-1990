import type { Household } from './household'
import type { Enterprise } from './business'
import type { Accounts } from './accounts'
import type { Employment } from './career'
export type Ability = 'iq' | 'fit' | 'art' | 'eq' | 'will' | 'cha' | 'eye'
export type Stat =
  | Ability
  | 'hp'
  | 'joy'
  | 'stress'
  | 'safe'
  | 'happy'
  | 'energy'
  | 'cash'
  | 'debt'
  | 'score'
  | 'rep'
  | 'xp'
export type EffectValue = Stat | 'skill' | 'n' | 'love' | 'friend' | 'risk'
export interface Effect extends Partial<Record<EffectValue, number>> {
  learn?: [number, number]
  second?: [number, number]
  family?: number
  flag?: string
  focus?: number
  plan?: number
  edu?: number
  who?: number
  person?: number
  guided?: number | null
  royalty?: number
  move?: string
  apart?: number
  retire?: boolean
  work?: boolean
  page?: string
  fixed?: boolean
  fixedRate?: boolean
  variable?: boolean
  track?: number
  action?: string
  style?: string
  scene?: string
  bill?: number
  scar?: string
  favor?: number
  miss?: string
  branch?: number
}
export interface Choice {
  l: string
  desc: string
  e: Effect
  reply?: string
  need?: string
}
export type Offered = Choice | false | null | undefined | 0 | ''
export interface Story {
  t: string
  b: string
  choices: Choice[]
  ref?: string
  core?: boolean
  major?: boolean
  node?: number
  pivot?: boolean
  pid?: number
  tag?: string
  original?: number
  back?: boolean
  jobAtIssue?: number
  coach?: number
  rare?: boolean
  project?: number
}
export interface Plot {
  id: number
  kind: string
  min: number
  max: number
  t: string
  b: string
  options: string[]
  follow: boolean
  after?: number
}
export interface Resolution {
  e: Effect
  text: string
  why: string[]
  grade: string
  fail: boolean
  big: boolean | number
}
export interface Result {
  t: string
  b: string
  fx: string[]
  story: string
  why?: string[]
  grade?: string
  next?: string
}
export interface LogEntry {
  d: string
  a: number
  t: string
  b: string
  pic: string
  major: boolean
}
export interface Memory {
  name: string
  seed: string
  trade?: number
  f: number
  mem?: string
  mainTrade?: number
}
export interface CastMember {
  name: string
  seed: number | string
  trade: number
  f: number
  mem: string
  id: number
}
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
  from?: Memory
  echo?: Memory
}
export interface Person {
  id: number
  name: string
  f: number
  role: string
  at: number
  offset: number
  person: string
  dream: string
  trade: number
  bond: number
  trust: number
  respect: number
  match: number
  mem: [number, string][]
  last: number
  stage: number
  away: boolean
  town: string
  career: string
  single: boolean
  seed: number | string
  end: number
  kid: boolean
  gone: boolean
  clash: number
  favors: number
  savings: number
  vital: number
  study: number
  partner: number
  path: number
  relative?: boolean
  echo?: boolean
  guided?: boolean
  fulfilled?: boolean
  edu?: number
  desc?: number
  star?: boolean
  link?: number | null
  loan?: number
  parent?: number
  source?: string
}
export type Relative = Pick<Person, 'name' | 'f' | 'career' | 'town' | 'trade' | 'end' | 'gone'> &
  Partial<Person>
export interface Rules {
  label: string
  autoRead: boolean
  decline: boolean
  care: boolean
  friends: boolean
  sport: boolean
  child: boolean
  firm: boolean
  plan: boolean
  review: number
  autoReview?: boolean
  detail?: boolean
  rebalance?: boolean
  hideReview?: boolean
}
export interface Condition {
  name: string
  i: number
  fee: number
  months: number
  severe: boolean
  scar: string
  leave: number
  base: number
  loss: number
  waiting: boolean
  insured?: boolean
  therapy?: string
}
export interface Business {
  kind: number
  staff: number
  ad: number
  mode: number
  price: number
  reach: number
  quality: number
  partner: number
  run: number
  total: number
}
export interface Firm {
  type?: undefined
  kind: number
  stage: number
  rate: number
  auto: boolean
  value: number
  name?: string
  partnerShare?: number
  crisis?: number
  lastYear?: number
}
export interface Property {
  type: 'property'
  value: number
  city: string
  name: string
  partnerShare?: number
  crisis?: never
}
export type Holding = Firm | Property
export type MailKind =
  | 'wedding'
  | 'loan'
  | 'union'
  | 'visit'
  | 'refer'
  | 'home'
  | 'care'
  | 'proposal'
  | 'like'
  | 'conflict'
  | 'child'
  | 'rescue'
  | 'part'
  | 'promise'
  | 'network'
export interface Mail {
  type: MailKind
  id: number
  at: number
  due: number
  seen?: boolean
  warned?: boolean
}
export interface Social {
  type:
    | 'album'
    | 'return'
    | 'shop'
    | 'partner'
    | 'scholar'
    | 'firm'
    | 'relief'
    | 'promise'
    | 'network'
    | 'home'
    | 'repay'
  id?: number
  name?: string
  node?: never
  story?: never
}
export interface FollowUp {
  node: number
  pid?: number
  prev: string
  failed: boolean
  selected: number
  origin: number
  story?: never
}
export type Pending = Social | FollowUp | { story: Story; node?: never; returning?: boolean }
export type Agenda = Pending & { at: number }
export type GrowthSnapshot = Record<string, number>
export type Change = [string, number, number]
export interface Period {
  from: string
  age: number
  focus: number
  job: number
  study: boolean
  major: number
  start: GrowthSnapshot
  activity: Change[]
  months: number
  plan: { parts: number[]; months: number }[]
  focusGain: number
  courseGain: number
  workGain: number
  wages: number
  side: number
  trade: number
  interest: number
  principal: number
  payout: number
  invest: number
  royalties: number
  spent: number
  slow: number
  medals: number
}
export type Review = Omit<Period, 'start'> & {
  to: string
  endAge: number
  changes: Change[]
  unlocks: string[]
  stop: string
}
export type Finance = {
  w: number
  living: number
  side: number
  hand: number
  roy: number
  biz: number
  pay: number
  interest: number
  net: number
}
export interface Ending {
  born: number
  age: number
  year: number
  cause?: string
  mainTrade: number
  id: string
  name: string
  seed: string
  f: number
  o: number
  mode: number
  net: number
  job: string
  best: string
  results: string[]
  cast: CastMember[]
  earned: number
  log: LogEntry[]
  q: boolean
  quest: number
  summary: {
    people: string[]
    given: string[]
    missed: string[]
    choices: Decision[]
    peak: number
    losses: number
    wins: number
    styles: string[]
  }
}
export type Decision = [string, string, string, string]
export interface Life extends Hero, Record<Stat, number> {
  runid: string
  a: number
  m: number
  born: number
  done: boolean
  major: number
  opening: number[]
  plan: number[]
  focus: number
  skills: number[]
  edu: number
  grad: number
  items: number[]
  job: number
  level: number
  people: Person[]
  log: LogEntry[]
  flash: string[]
  flags: Record<string, number | boolean | undefined> & {
    fail?: number
    unpaid?: number
    exclusive?: number
  }
  medals: string[]
  city: string
  home: string
  view: string
  lover: number
  spouse: number
  traits: Record<string, number>
  port: number[]
  house: { value: number; city: string } | null
  biz: Business | null
  past: string[]
  story: IssuedStory | null
  work: number
  spent: string[]
  royalty: number
  check: string[]
  result: Result | null
  arc: string[]
  questDone: boolean
  letters: string[]
  family: number
  completed: string[]
  history: [number, number, string][]
  high: number
  version: number
  generation: number
  ancestors: {
    name: string
    born: number
    when: number
    part: number
    cause?: string
    title: string
  }[]
  danger: number
  free: number
  approach: number
  challenge: number
  rules: Rules
  holdings: Holding[]
  strategy: number[]
  basis: number[]
  realized: number[]
  flows: [string, string, string, number][]
  reserve: number
  legacyDebt: number
  interestPaid: number
  track: number
  losses: number
  successes: number
  serial: number
  mail: Mail[]
  archive: { title: string; name?: string; date: string; text: string; id?: number }[]
  agenda: Agenda[]
  promises: { at: number; id: number }[]
  roads: Record<string, number>
  scars: string[]
  condition: Condition | null
  records: [string, string][]
  visits: string[]
  claims: number
  legacySince: string
  style: string[]
  appearances: Record<string, number>
  kinship: string[]
  familyFund: number
  willPlan: { heir: number; charity: number; split: string }
  insurance: number
  coverage: number
  early: string[]
  partners: number[]
  invested: number
  habits: Record<number, number>
  decisions: Decision[]
  season: number[]
  links: number[]
  missed: string[]
  fans: number
  screened?: number
  trackXP?: number
  premarital?: number
  retired?: boolean
  pension?: number
  warming?: boolean
  lastSick?: number
  lastTurn?: number
  wealth?: [number, number][]
  yield?: number
  rounding?: Record<number, number>
  cause?: string
  ending?: Ending
  periodStart?: GrowthSnapshot
  review?: Review
}
export interface Library {
  runs: Ending[]
  xp: number
  seen: string[]
  forks: Life[]
  unlock: string[]
  book?: Record<string, string[]>
}
export type IssuedStory = Story & { ref: string }
export interface Progress {
  slot: number
  g: Life | null
  forks: Life[]
  meta: Library
}

export type Snapshot<T> = T extends object ? { readonly [K in keyof T]: Snapshot<T[K]> } : T

export interface Simulation extends Progress, Employment, Accounts, Enterprise, Household {
  origins: unknown[]
  gifts: unknown[]
  times: number[]
  challenges: unknown[]
  start(hero: Hero): void
  close(p: Person): number
  industry(i: number): string
  randomPal(): Person | undefined
  place(view?: string): string
  remember(p: Person, text: string, level?: number): void
  add(stat: Stat, amount: number): void
  engage(p: Person): void
  separate(p: Person): void
  growthSnapshot(): GrowthSnapshot
  growthDiff(from: GrowthSnapshot, to: GrowthSnapshot): Change[]
  growthLabel(k: string): string
  growthValue(k: string, n: number, delta: boolean): string
  apply(e: Effect, name: string): void
  actionOutcome(e: Effect, name: string): Effect
  log(name: string, description: string, pic?: string, major?: boolean): void
  presets3: Rules[]
  idate(): string
  year(): number
  drawDue(): void
  stamp(): number
  letterStory(m: Mail): IssuedStory
  answerMail(m: Mail, index: number): boolean
  next(months: number): void
  urgentMail(): boolean
  processMail(): void
  check(): void
  blocked(choice: Choice): string
  decide(index: number, field?: number): void
}
