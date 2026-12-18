import { promotion } from './career.ts'
import type { Simulation, Story } from './model'
import { freeze } from './saves.ts'

// A detached result for callers that advance many times without opening a panel.
// Leave the full log, cast, forks and rolling library to progress() and backup().
export function summary(engine: Simulation) {
  const g = engine.g
  if (!g) return null
  const options = (s: Story) =>
    s.choices.flatMap((choice, index) => (engine.blocked(choice) ? [] : [index]))
  const story = g.story
  const mail = !story && g.mail[0]
  return freeze({
    age: g.a,
    month: g.m,
    cash: g.cash,
    debt: g.debt,
    hp: g.hp,
    energy: g.energy,
    total: engine.total(),
    focus: g.focus,
    skill: g.skills[g.focus],
    job: g.job,
    retired: !!g.retired,
    enrolled: engine.enrolled(),
    promotion: !!promotion(engine)?.ready,
    spouse: g.spouse,
    children: g.spouse < 0 ? 0 : engine.children().length,
    strategy: g.strategy.slice(),
    reserve: g.reserve,
    rebalance: !!g.rules.rebalance,
    business: !!g.biz,
    holdings: g.holdings.length,
    story: story
      ? {
          title: story.t,
          ref: story.ref,
          node: story.node,
          pivot: story.pivot,
          tag: story.tag,
          options: options(story),
        }
      : null,
    letter: mail
      ? {
          mail: { at: mail.at, type: mail.type, id: mail.id },
          options: options(engine.letterStory(mail)),
        }
      : null,
    done: g.done,
    results: g.ending?.results.slice(),
  })
}
