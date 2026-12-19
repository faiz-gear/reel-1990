import { z } from 'zod'
import { defaultContent, ticket } from './content.ts'
import { defaultCatalog, type Catalog } from './catalog.ts'
import type { Backup } from './saves'

// The same wire format crosses both trust boundaries. Keep rich optional data,
// reject unexpected keys and validate references before mutating the session.
const obj = z.strictObject
const text = z.string().regex(/^[^<>]*$/)
const label = text.min(1)
const key = label.refine((x) => !['__proto__', 'prototype', 'constructor'].includes(x))
const num = z.number().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER)
const integer = z.int()
const funds = integer.nonnegative()
const nonnegative = num.nonnegative()
const flag = z.boolean()
const words = z.array(text)
const values = z.record(key, num)
const range = (max: number, min = 0) => integer.min(min).max(max)
const binary = range(1)
const age = range(115)
const year = integer.min(1990)
type Index = Pick<Catalog, 'jobs' | 'stores' | 'items'> & Pick<typeof defaultContent, 'byId'>
function schemas({ jobs, items, stores, byId }: Index) {
  const job = range(jobs.length - 1)
  const optionalJob = range(jobs.length - 1, -1)
  const store = range(stores.length - 1)
  const personId = integer.min(-1)
  const seed = z.union([label, integer])
  const plan = z
    .array(range(100))
    .length(6)
    .refine((xs) => xs.reduce((a, b) => a + b, 0) === 100)
  const entry = obj({ d: label, a: age, t: label, b: text, pic: label, major: flag })
  const log = z.array(entry).min(1)
  const decisions = z.array(z.tuple([text, text, text, text]))
  const memory = obj({
    name: label,
    seed: label,
    f: binary,
    trade: job.optional(),
    mainTrade: job.optional(),
    mem: text.optional(),
  })
  const cast = obj({ id: range(7, 2), name: label, seed, f: binary, trade: job, mem: text })
  const ending = obj({
    id: label,
    name: label,
    seed: label,
    f: binary,
    o: range(8),
    mode: binary,
    born: year,
    age,
    year,
    cause: text.optional(),
    mainTrade: job,
    net: num,
    job: label,
    best: label,
    results: words.min(1),
    cast: z.array(cast).length(6),
    earned: range(8, 3),
    log,
    q: flag,
    quest: range(6),
    summary: obj({
      people: words,
      given: words,
      missed: words,
      choices: decisions,
      peak: nonnegative,
      losses: funds,
      wins: funds,
      styles: words,
    }),
  }).refine(
    (v) =>
      v.year === v.born + v.age &&
      v.cast.every((p, i) => p.id === i + 2) &&
      v.earned === 3 + Math.min(3, v.results.length - 1) + (v.q ? 2 : 0),
  )

  const person = obj({
    id: funds,
    name: label,
    f: binary,
    role: text,
    at: integer,
    offset: integer,
    person: label,
    dream: label,
    trade: job,
    bond: num,
    trust: num,
    respect: num,
    match: num,
    mem: z.array(z.tuple([integer, text])),
    last: integer,
    stage: range(3),
    away: flag,
    town: label,
    career: text,
    single: flag,
    seed,
    end: integer,
    kid: flag,
    gone: flag,
    clash: num,
    favors: num,
    savings: funds,
    vital: num,
    study: num,
    partner: personId,
    path: num,
    relative: flag.optional(),
    echo: flag.optional(),
    guided: flag.optional(),
    fulfilled: flag.optional(),
    edu: range(3).optional(),
    desc: year.optional(),
    star: flag.optional(),
    link: funds.nullish(),
    loan: funds.optional(),
    parent: personId.optional(),
    source: text.optional(),
  })
  const learn = z.tuple([job, num])
  const action = z.enum([
    'move',
    'dismiss',
    'rehire',
    'royalty',
    'fan',
    'apart',
    'moveTogether',
    'share',
    'separateCash',
    'evening',
    'promote',
    'pausework',
    'exclusive',
    'rebrand',
    'closeStore',
    'delegate',
    'retireNow',
    'scholar',
    'inn',
    'angel',
    'courtyard',
    'cinema',
    'reduce',
    'safehome',
    'pairhome',
    'learnMate',
    'sharehome',
    'awayKid',
    'fundKid',
    'partner',
    'road',
    'medLeave',
    'medKin',
    'medOut',
    'joint',
    'freeze',
  ])
  const effect = obj({
    iq: num,
    fit: num,
    art: num,
    eq: num,
    will: num,
    cha: num,
    eye: num,
    hp: num,
    joy: num,
    stress: num,
    safe: num,
    happy: num,
    energy: num,
    cash: integer,
    debt: integer,
    score: num,
    rep: num,
    xp: num,
    skill: num,
    n: num,
    love: num,
    friend: num,
    risk: range(3),
    learn,
    second: learn,
    family: num,
    flag: key,
    focus: job,
    plan: range(4),
    edu: range(3),
    who: funds,
    person: funds,
    guided: funds.nullable(),
    royalty: num,
    move: label,
    apart: num,
    retire: flag,
    work: flag,
    page: label,
    fixed: flag,
    fixedRate: flag,
    variable: flag,
    track: range(11),
    action,
    style: label,
    scene: label,
    bill: funds,
    scar: text,
    favor: num,
    miss: text,
    branch: range(4),
  })
    .partial()
    .refine((e) => {
      if (!e.action) return true
      if (['joint', 'apart', 'moveTogether'].includes(e.action)) return (e.person ?? e.who) != null
      if (['inn', 'angel', 'courtyard', 'cinema'].includes(e.action))
        return !!e.style && e.cash != null && e.cash < 0
      return true
    })
  const choice = obj({
    l: label,
    desc: text,
    e: effect,
    reply: text.optional(),
    need: text.optional(),
  })
  const node = integer.refine((id) => byId.has(id))
  const story = obj({
    key: label.optional(),
    t: label,
    b: text,
    choices: z.array(choice).min(1),
    ref: label.optional(),
    core: flag.optional(),
    major: flag.optional(),
    node: node.optional(),
    pivot: flag.optional(),
    pid: funds.optional(),
    tag: text.optional(),
    original: funds.optional(),
    back: flag.optional(),
    jobAtIssue: optionalJob.optional(),
    coach: funds.optional(),
    rare: flag.optional(),
    project: range(11).optional(),
  })
  const agenda = z.union([
    obj({ at: funds, story, returning: flag.optional() }),
    obj({
      at: funds,
      node,
      pid: funds.optional(),
      prev: text,
      failed: flag,
      selected: funds,
      origin: node,
    }).refine(({ origin, node, selected }) => {
      const plot = byId.get(origin)
      return (
        plot?.after === node &&
        (selected < plot.options.length ||
          (origin === ticket && (selected === 3 || selected === 4)))
      )
    }),
    obj({
      at: funds,
      type: z.enum(['album', 'return', 'shop', 'partner', 'promise', 'network', 'home', 'repay']),
      id: funds,
    }),
    obj({ at: funds, type: z.enum(['scholar', 'relief']) }),
    obj({ at: funds, type: z.literal('firm'), name: label }),
  ])
  const mail = obj({
    type: z.enum([
      'wedding',
      'loan',
      'union',
      'visit',
      'refer',
      'home',
      'care',
      'proposal',
      'like',
      'conflict',
      'child',
      'rescue',
      'part',
      'promise',
      'network',
    ]),
    id: funds,
    at: funds,
    due: funds,
    seen: flag.optional(),
    warned: flag.optional(),
  }).refine((m) => m.due >= m.at)
  const change = z.array(z.tuple([label, num, num]))
  const review = obj({
    from: label,
    age,
    focus: job,
    job: optionalJob,
    study: flag,
    major: optionalJob,
    activity: change,
    months: funds,
    plan: z.array(obj({ parts: plan, months: funds })),
    focusGain: num,
    courseGain: num,
    workGain: num,
    wages: num,
    side: num,
    trade: num,
    interest: num,
    principal: num,
    payout: num,
    invest: num,
    royalties: num,
    spent: num,
    slow: num,
    medals: funds,
    to: label,
    endAge: age,
    changes: change,
    unlocks: words,
    stop: label,
  })
  const rules = obj({
    label: label,
    autoRead: flag,
    decline: flag,
    care: flag,
    friends: flag,
    sport: flag,
    child: flag,
    firm: flag,
    plan: flag,
    review: funds,
    detail: flag.optional(),
    rebalance: flag.optional(),
    hideReview: flag.optional(),
    autoReview: flag.optional(),
  })
  const ledger = z.array(funds).length(10)
  const holding = z.union([
    obj({
      type: z.literal('property'),
      name: label,
      value: funds,
      city: label,
      partnerShare: num.optional(),
    }),
    obj({
      kind: store,
      stage: range(6),
      rate: num,
      auto: flag,
      value: funds,
      name: label,
      partnerShare: num.optional(),
      crisis: num.optional(),
      lastYear: integer.optional(),
    }),
  ])
  const business = obj({
    kind: store,
    staff: num,
    ad: num,
    mode: range(3),
    price: num,
    reach: num,
    quality: num,
    partner: personId,
    run: num,
    total: num,
  })
  const condition = obj({
    name: label,
    i: range(13),
    fee: funds,
    months: funds,
    severe: flag,
    scar: text,
    leave: funds,
    base: funds,
    loss: num,
    waiting: flag,
    insured: flag.optional(),
    therapy: text.optional(),
  })

  const castFields = {
    name: label,
    seed: label,
    o: range(8),
    f: binary,
    gift: range(9),
    quest: range(6),
    mode: binary,
    begin: z.literal([0, 6, 15, 18, 22, 35]),
    danger: range(2),
    free: binary,
    approach: range(2, -1),
    challenge: range(7),
    memory: range(7).optional(),
    opening: z.array(range(3)).length(6),
    echo: memory.optional(),
    from: memory.optional(),
  }
  const casting = obj({
    ...castFields,
    danger: castFields.danger.default(1),
    free: castFields.free.default(0),
    approach: range(2).default(1),
    challenge: castFields.challenge.default(0),
    opening: castFields.opening.optional(),
  })
  const life = obj({
    version: z.literal(3),
    ...castFields,
    runid: label,
    a: age,
    m: range(11),
    born: year,
    done: flag,
    major: optionalJob,
    plan,
    focus: job,
    skills: z.array(nonnegative.max(250)).length(jobs.length),
    edu: range(3),
    grad: funds,
    items: z.array(range(items.length - 1)),
    job: optionalJob,
    level: range(3),
    people: z.array(person).min(90),
    log,
    flash: words,
    flags: z.record(key, z.union([num, flag])),
    medals: words,
    city: label,
    home: label,
    view: label,
    lover: personId,
    spouse: personId,
    traits: values,
    cash: funds,
    debt: funds,
    energy: nonnegative,
    score: num,
    xp: nonnegative,
    rep: nonnegative,
    hp: nonnegative.max(100),
    joy: num,
    stress: num,
    safe: num,
    happy: num,
    iq: num,
    fit: num,
    art: num,
    eq: num,
    will: num,
    cha: num,
    eye: num,
    port: ledger,
    house: obj({ value: funds, city: label }).nullable(),
    biz: business.nullable(),
    past: words,
    story: story.extend({ ref: label }).nullable(),
    work: num,
    spent: words,
    royalty: num,
    check: words,
    result: obj({
      t: label,
      b: text,
      fx: words,
      story: text,
      why: words.optional(),
      grade: text.optional(),
      next: text.optional(),
    }).nullable(),
    arc: words,
    questDone: flag,
    letters: words,
    family: num,
    completed: words,
    history: z.array(z.tuple([integer, num, text])),
    high: num,
    generation: integer.positive(),
    ancestors: z.array(
      obj({
        name: label,
        born: year,
        when: year,
        part: funds,
        cause: text.optional(),
        title: text,
      }),
    ),
    rules,
    holdings: z.array(holding),
    strategy: ledger,
    basis: ledger,
    realized: z.array(num).length(10),
    flows: z.array(z.tuple([text, text, text, num])),
    reserve: nonnegative,
    legacyDebt: funds,
    interestPaid: funds,
    track: range(11, -1),
    losses: funds,
    successes: funds,
    serial: funds,
    mail: z.array(mail),
    archive: z.array(
      obj({ title: label, name: text.optional(), date: text, text, id: funds.optional() }),
    ),
    agenda: z.array(agenda),
    promises: z.array(obj({ at: funds, id: funds })),
    roads: values,
    scars: words,
    condition: condition.nullable(),
    records: z.array(z.tuple([text, text])),
    visits: words,
    claims: funds,
    legacySince: text,
    style: words,
    appearances: values,
    kinship: words,
    familyFund: funds,
    willPlan: obj({ heir: personId, charity: range(100), split: z.enum(['equal', 'prefer']) }),
    insurance: funds,
    coverage: num,
    early: words,
    partners: z.array(funds),
    invested: funds,
    habits: values,
    decisions,
    season: z.array(range(11)),
    links: z.array(funds),
    missed: words,
    fans: funds,
    screened: integer.optional(),
    trackXP: nonnegative.optional(),
    premarital: funds.optional(),
    retired: flag.optional(),
    pension: num.optional(),
    warming: flag.optional(),
    lastSick: integer.optional(),
    lastTurn: integer.optional(),
    wealth: z.array(z.tuple([integer, num])).optional(),
    yield: num.optional(),
    rounding: values.optional(),
    cause: text.optional(),
    ending: ending.optional(),
    periodStart: values,
    review: review.optional(),
  }).refine((g) => {
    const linked = (id?: number | null) => id == null || id < g.people.length
    const validCharacter = (node?: number, pid?: number) => {
      if (!linked(pid)) return false
      const kind = node == null ? undefined : byId.get(node)?.kind
      if (kind === 'child') return pid != null && g.people[pid].kid
      if (kind === 'love') return pid != null && pid >= 2 && !g.people[pid].kid
      return true
    }
    const validStory = (s: z.infer<typeof story>) =>
      validCharacter(s.node, s.pid) &&
      linked(s.coach) &&
      s.choices.every(({ e }) => linked(e.who) && linked(e.person) && linked(e.guided))
    return (
      (g.generation !== 1 || g.born === 1990) &&
      g.done === !!g.ending &&
      (!g.ending ||
        (g.ending.id === g.runid &&
          g.ending.age === g.a &&
          g.ending.born === g.born &&
          g.ending.name === g.name &&
          g.ending.seed === g.seed)) &&
      [g.spouse, g.lover, g.willPlan.heir, g.biz?.partner, ...g.partners, ...g.links].every(
        linked,
      ) &&
      g.people.every(
        (p, i) => p.id === i && linked(p.link) && linked(p.partner) && linked(p.parent),
      ) &&
      [...g.mail, ...g.archive, ...g.promises].every((q) => linked(q.id)) &&
      (!g.story || validStory(g.story)) &&
      g.agenda.every((q) =>
        'story' in q
          ? validStory(q.story)
          : 'node' in q
            ? validCharacter(q.node, q.pid)
            : !('id' in q) || (linked(q.id) && (q.type !== 'repay' || g.people[q.id].loan != null)),
      )
    )
  })
  const forks = z
    .array(life)
    .max(6)
    .refine((arr) => arr.every((g, i) => !g.done && g.story && (i === 0 || arr[i - 1].a < g.a)))
  type Owner = { name: string; seed: string; born: number }
  function matching(owner: Owner, snapshots: z.infer<typeof forks>, age: number) {
    return snapshots.every(
      (s) => s.name === owner.name && s.seed === owner.seed && s.born === owner.born && s.a <= age,
    )
  }
  const slot = obj({ stamp: funds, g: life, forks }).refine((v) => matching(v.g, v.forks, v.g.a))
  const library = obj({
    xp: funds,
    runs: z.array(ending).max(32),
    seen: words,
    unlock: words,
    forks,
    book: z.record(key, words.max(800)).optional(),
  }).refine(
    (m) =>
      new Set(m.runs.map((r) => r.id)).size === m.runs.length &&
      m.xp >= m.runs.reduce((sum, r) => sum + r.earned, 0) &&
      (!m.forks.length || (m.runs.length > 0 && matching(m.runs[0], m.forks, m.runs[0].age))),
  )
  const backup = obj({
    version: z.literal('reel-1990-v4'),
    slots: z.array(slot.nullable()).length(3),
    slot: range(3, 1),
    meta: library,
  }).refine(({ slots, slot, meta }) => {
    if (slots.some(Boolean) && !slots[slot - 1]) return false
    const live = new Set<string>()
    return slots.every((v) => {
      if (!v) return true
      const run = meta.runs.find((r) => r.id === v.g.runid)
      if (!v.g.done) {
        if (run || live.has(v.g.runid)) return false
        live.add(v.g.runid)
        return true
      }
      // Older films can have left the 32-reel library while their slot survives.
      return run ? JSON.stringify(run) === JSON.stringify(v.g.ending) : meta.runs.length === 32
    })
  })

  return { ending, casting, parseBackup: (source: unknown): Backup => backup.parse(source) }
}

const defaults = schemas({ ...defaultCatalog, ...defaultContent })
export type Film = z.infer<typeof defaults.ending>
export function schemasFor(index: Index) {
  return index.byId === defaultContent.byId && index.jobs === defaultCatalog.jobs
    ? defaults
    : schemas(index)
}
