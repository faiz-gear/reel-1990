import CityMap from './components/CityMap.vue'
import Practice from './components/Practice.vue'

export default function installDistrict(reel) {
  function visitScene(to, fold = true) {
    const life = reel.g
    const ref = reel.application.scene().ref
    function navigate(operation) {
      const result = reel.application.dispatch(operation)
      if (!result.applied) return reel.toast(result.reason)
      if (fold) reel.folded = true
      reel.paint(result.alerts)
    }
    if (to === 'beach' && !life.flags.sea) {
      if (life.cash < 1200) return reel.toast('首次旅程需 ¥1,200，或通过故事抵达')
      return reel.confirmIt(
        '出发去海边？',
        '首次往返车费 ¥1,200。',
        () => navigate({ type: 'beachTrip', ref }),
        cityMap,
      )
    }
    if (to === 'villa' && !life.flags.villa) return reel.panel('life')
    navigate({ type: 'visit', to })
  }
  function cityMap() {
    reel.componentDialog(
      '逛逛' + reel.g.city,
      CityMap,
      {
        age: reel.g.a,
        view: reel.application.scene().view,
        year: reel.year(),
        date: reel.idate(),
        rand: reel.rand,
        onVisit: visitScene,
        onMove: () => reel.panel('city'),
      },
      'map',
      'mapSheet',
    )
  }
  function practice(activity) {
    const menu = reel.application.practiceMenu(activity)
    if (!menu) return
    const { ref } = reel.application.scene()
    const { skill, choices } = menu
    reel.componentDialog(
      menu.title,
      Practice,
      {
        energy: reel.g.energy,
        cash: reel.g.cash,
        skill: skill != null ? reel.industry(skill) + ' Lv.' + reel.rank(reel.g.skills[skill]) : '',
        options: choices.map(([name, effect, fee = 20]) => ({
          name,
          cost: Math.max(0, -(effect.cash || 0)),
          fee,
        })),
        preview: (index, times) => reel.activityPreview(choices[index][1], times),
        onCommit(index, times) {
          const prior = reel.measureLife()
          const result = reel.application.dispatch({
            type: 'practice',
            activity,
            index,
            times,
            ref,
          })
          if (!result.applied) return reel.toast(result.reason)
          reel.paint(result.alerts)
          reel.recentChanges(prior)
          reel.stage.performPose(activity)
        },
      },
      skill != null ? 'camera' : 'sparkles',
      skill != null ? 'tiny' : 'small activitySheet',
    )
  }
  Object.assign(reel, { visitScene, cityMap, practice })
}
