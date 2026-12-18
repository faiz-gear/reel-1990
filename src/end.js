import Ending from './components/Ending.vue'
import Library from './components/Library.vue'
import Film from './components/Film.vue'
import Profile from './components/Profile.vue'
import Contacts from './components/Contacts.vue'
import { relationshipMenu } from './core/relationships.ts'
export default function installEnd(reel) {
  let listType = 0
  function people() {
    const { g } = reel.application.progress()
    reel.componentDialog(
      '身边的人',
      Contacts,
      {
        people: g.people
          .filter((p) => p.at <= g.a)
          .map((p) => ({
            ...p,
            model: reel.modelId(p),
            label: reel.bond(p),
            closeness: reel.close(p),
          })),
        spouse: g.spouse,
        tab: listType,
        count: reel.mailCount(),
        onTab: (index) => (listType = index),
        onFamily: reel.familyDesk,
        onMail: reel.readMailbox,
        onProfile: profile,
      },
      'users',
      'big',
    )
  }
  function profile(id) {
    const { g } = reel.application.progress()
    const p = g.people[id]
    const married = g.spouse === id
    function change(action) {
      const result = reel.application.dispatch({ type: 'relationship', id, action })
      if (!result.applied) return reel.toast(result.reason)
      if (action === 'leave') reel.paint(result.alerts)
      else {
        profile(id)
        if (result.alerts.length) reel.toast(result.alerts.join(' · '))
      }
    }
    reel.componentDialog(
      '人物小传',
      Profile,
      {
        p,
        age: g.a + p.offset,
        born: g.born,
        model: reel.modelId(p),
        label: reel.bond(p),
        specialty: reel.industry(p.trade),
        energy: g.energy,
        shared: !!g.flags.shared,
        married,
        partner: g.lover === id,
        friend: g.people[p.link]?.name,
        actions: relationshipMenu(reel, p),
        money: reel.yuan,
        line: reel.memoryLine,
        onVisit: profile,
        onFamily: reel.familyDesk,
        onAction(action) {
          if (action !== 'leave') return change(action)
          const split =
            married && g.flags.shared
              ? '按共同预算，将分给对方 ' +
                reel.yuan(reel.R(Math.max(0, g.cash - (g.premarital || 0)) * 0.5)) +
                '。'
              : ''
          reel.confirmIt(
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
  function chooseFork(arr) {
    reel.modal(
      '回到岔路',
      '<p>从当时的人物关系、资产和技能重新开始。保存到新的胶卷，或在确认后覆盖一卷。</p><div class="grid2">' +
        arr
          .map((v, i) =>
            reel.B(
              '<div><b>' +
                v.a +
                ' 岁　' +
                (v.story?.t || '这一年的开端') +
                '</b><small>' +
                v.city +
                ' · ' +
                v.name +
                '</small></div>' +
                reel.I('rewind'),
              () => {
                slotPicker((slot, overwrite) => {
                  const result = reel.application.dispatch({
                    type: 'replay',
                    index: i,
                    slot,
                    overwrite,
                    library: arr === reel.meta.forks,
                  })
                  if (!result.applied) return reel.toast(result.reason)
                  reel.sceneKey = ''
                  reel.paint()
                })
              },
              'option',
            ),
          )
          .join('') +
        '</div>',
      'rewind',
      'small',
    )
  }
  function slotPicker(fn, preserve = false) {
    const data = reel.application.backup()
    reel.modal(
      '要存在哪一卷？',
      [1, 2, 3]
        .map((i) => {
          let z = data?.slots[i - 1]
          return reel.item(
            '第 ' + i + ' 卷',
            z ? z.g.name + ' · ' + z.g.a + ' 岁' : '空白',
            reel.B(
              '存入',
              () =>
                reel.protectedAction(() =>
                  z
                    ? reel.confirmIt('覆盖旧进度？', '会替换此卷上原有的故事。', () => fn(i, true))
                    : fn(i, false),
                ),
              'soft',
              preserve && i === reel.slot,
            ),
          )
        })
        .join(''),
      'save',
      'tiny',
    )
  }
  function library() {
    const { meta } = reel.application.progress()
    const playing = reel.screenMode === 'game'
    reel.componentDialog(
      '人生片库',
      Library,
      {
        runs: meta.runs,
        xp: meta.xp,
        forks: !!meta.forks.length,
        playing,
        onCollections: reel.collections,
        onForks: () => chooseFork(reel.meta.forks),
        onFilm: (i) => film(meta.runs[i]),
        onBack: () => (playing ? reel.closePanel() : reel.casting()),
      },
      'film',
    )
  }
  function models(v) {
    return v.log.map((x) => reel.modelId({ f: v.f, offset: x.a - (reel.g?.a ?? 0) }))
  }
  function film(v) {
    reel.componentDialog(
      v.name + ' 的一生',
      Film,
      {
        film: v,
        models: models(v),
        peak: reel.yuan(v.summary.peak),
        net: reel.yuan(v.net),
        cast: v.cast.map((p) => reel.modelId({ ...p, offset: 24 - (reel.g?.a ?? 0) })),
        onCast(i) {
          const p = v.cast[i]
          reel.casting({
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
    reel.frame('', 'cinema', 'ending')
    reel.mount('main', Ending, {
      film: g.ending,
      models: models(g.ending),
      count: meta.runs.length,
      forks: !!forks.length,
      adults: !!reel.adults().length,
      canPlay: () => !reel.page,
      onFilm: () => film(g.ending),
      onForks: () => chooseFork(reel.forks),
      onFamily: reel.familyDesk,
      onParallel: () => reel.casting({ name: g.name, o: g.o, f: g.f, gift: g.gift, mode: 1 }),
      onCast: () => reel.casting(),
      onTitle: () => reel.protectedAction(reel.main),
      onSaves: reel.saves,
    })
  }
  for (let k in reel.ART) {
    let raw = atob(reel.ART[k].split(',')[1]),
      bytes = new Uint8Array(raw.length)
    for (let j = 0; j < bytes.length; j++) bytes[j] = raw.charCodeAt(j)
    reel.ART[k] = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
  }
  Object.assign(reel, {
    people,
    profile,
    chooseFork,
    slotPicker,
    library,
    film,
    ending,
  })
  Object.defineProperties(reel, {
    listType: {
      get: () => listType,
      set: (value) => {
        listType = value
      },
    },
  })
}
