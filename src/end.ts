import Forks from './components/Forks.vue'
import type { Snapshot, Life, Ending as FilmData } from './core/model'
import type { RelationshipAction } from './core/relationships'
import type { Reel } from './screens'
import Ending from './components/Ending.vue'
import Library from './components/Library.vue'
import Film from './components/Film.vue'
import Profile from './components/Profile.vue'
import Contacts from './components/Contacts.vue'
export default function installEnd(reel: Reel) {
  let listType = 0
  function people() {
    const g = reel.g
    reel.ui.componentDialog(
      '身边的人',
      Contacts,
      {
        people: g.people
          .filter((p) => p.at <= g.a)
          .map((p) => ({
            ...p,
            model: reel.render.modelId(p),
            label: reel.bond(p),
            closeness: reel.close(p),
          })),
        spouse: g.spouse,
        tab: listType,
        count: reel.mailCount(),
        onTab: (index: number) => (listType = index),
        onFamily: reel.journal.familyDesk,
        onMail: reel.journal.readMailbox,
        onProfile: profile,
      },
      'users',
      'big',
    )
  }
  function profile(id: number) {
    const g = reel.g
    const p = g.people[id]
    const married = g.spouse === id
    function change(action: RelationshipAction) {
      const result = reel.application.dispatch({ type: 'relationship', id, action })
      if (!result.applied) return reel.ui.toast(result.reason)
      if (action === 'leave') reel.play.paint(result.alerts)
      else {
        profile(id)
        if (result.alerts.length) reel.ui.toast(result.alerts.join(' · '))
      }
    }
    reel.ui.componentDialog(
      '人物小传',
      Profile,
      {
        p,
        age: g.a + p.offset,
        born: g.born,
        model: reel.render.modelId(p),
        label: reel.bond(p),
        specialty: reel.industry(p.trade),
        energy: g.energy,
        shared: !!g.flags.shared,
        married,
        partner: g.lover === id,
        friend: g.people[p.link ?? -1]?.name,
        actions: reel.relationships(id),
        money: reel.yuan,
        line: reel.studio.memoryLine,
        onVisit: profile,
        onFamily: reel.journal.familyDesk,
        onAction(action: RelationshipAction) {
          if (action !== 'leave') return change(action)
          const split =
            married && g.flags.shared
              ? '按共同预算，将分给对方 ' +
                reel.yuan(reel.R(Math.max(0, g.cash - (g.premarital || 0)) * 0.5)) +
                '。'
              : ''
          reel.ui.confirmIt(
            '确定结束关系？',
            '共同回忆仍会保留，孩子会继续成长。' + split,
            () => change(action),
            () => profile(id),
          )
        },
      },
      'book-heart',
      'small',
      people,
    )
  }
  function chooseFork(forks: Snapshot<Life[]>) {
    const library = forks === reel.meta.forks
    reel.ui.componentDialog(
      '回到岔路',
      Forks,
      {
        forks,
        onSelect(index: number) {
          slotPicker((slot, overwrite) => {
            const result = reel.application.dispatch({
              type: 'replay',
              index,
              slot,
              overwrite,
              library,
            })
            if (!result.applied) return reel.ui.toast(result.reason)
            reel.play.paint()
          })
        },
      },
      'rewind',
      'small',
    )
  }
  function slotPicker(fn: (slot: number, overwrite: boolean) => void, preserve = false) {
    const data = reel.application.backup()
    reel.ui.actions(
      '要存在哪一卷？',
      '',
      [1, 2, 3].map((i) => {
        const z = data?.slots[i - 1]
        return {
          title: '第 ' + i + ' 卷',
          hint: z ? z.g.name + ' · ' + z.g.a + ' 岁' : '空白',
          label: '存入',
          disabled: preserve && i === reel.slot,
          run: () =>
            reel.ui.protectedAction(() =>
              z
                ? reel.ui.confirmIt('覆盖旧进度？', '会替换此卷上原有的故事。', () => fn(i, true))
                : fn(i, false),
            ),
        }
      }),
      'save',
      '',
    )
  }
  function library() {
    const { meta } = reel.application.progress()
    const playing = reel.ui.screenMode === 'game'
    reel.ui.componentDialog(
      '人生片库',
      Library,
      {
        runs: meta.runs,
        xp: meta.xp,
        forks: !!meta.forks.length,
        playing,
        onCollections: reel.journal.collections,
        onForks: () => chooseFork(reel.meta.forks),
        onFilm: (i: number) => film(meta.runs[i]),
        onBack: () => (playing ? reel.ui.closePanel() : reel.ui.casting()),
      },
      'film',
    )
  }
  function models(v: Snapshot<FilmData>) {
    return v.log.map((x) =>
      reel.render.modelId({ f: v.f, offset: x.a - (reel.application.progress().g?.a ?? 0) }),
    )
  }
  function film(v: Snapshot<FilmData>) {
    reel.ui.componentDialog(
      v.name + ' 的一生',
      Film,
      {
        film: v,
        models: models(v),
        peak: reel.yuan(v.summary.peak),
        net: reel.yuan(v.net),
        cast: v.cast.map((p) =>
          reel.render.modelId({ ...p, offset: 24 - (reel.application.progress().g?.a ?? 0) }),
        ),
        onCast(i: number) {
          const p = v.cast[i]
          reel.ui.casting({
            name: p.name,
            f: p.f,
            o: (v.o + p.id) % reel.origins.length,
            from: {
              name: v.name,
              f: v.f,
              seed: v.seed,
              mem: p.mem,
              trade: p.trade,
              mainTrade: v.mainTrade,
            },
            gift: p.trade % 6,
          })
        },
      },
      'film',
      '',
      library,
    )
  }
  function ending() {
    const { g, meta, forks } = reel.application.progress()
    if (!g?.ending) return
    const ended = g.ending
    reel.ui.frame('cinema', 'ending')
    reel.mount('main', Ending, {
      film: g.ending,
      models: models(g.ending),
      count: meta.runs.length,
      forks: !!forks.length,
      adults: !!reel.adults(),
      canPlay: () => !reel.ui.page,
      onFilm: () => film(ended),
      onForks: () => chooseFork(reel.forks),
      onFamily: reel.journal.familyDesk,
      onParallel: () => reel.ui.casting({ name: g.name, o: g.o, f: g.f, gift: g.gift, mode: 1 }),
      onCast: () => reel.ui.casting(),
      onTitle: () => reel.ui.protectedAction(reel.ui.main),
      onSaves: reel.ui.saves,
    })
  }
  return {
    people,
    profile,
    chooseFork,
    slotPicker,
    library,
    film,
    ending,
  }
}
