exec(open('rig/model.py').read())
def cast(n):
 global root
 clean();root=group()
 baby=n==0;child=1<=n<=4 or n in (17,18);teen=n in (5,6,19,20);old=13<=n<=16;girl=n%2==0 and not baby
 cloth=[gold,'FEAC29','E96743','4A9690','FA987D','2E73A6','377BA1','28817C','CE5742','7099AE','E2A149','56806C','996392','865539','905870','395969','53804F','3861A1','F08C38','156E6A','C63539','AC4324','5784B2','4C4E7A','80A451'][n]
 skin='FFB683' if not old else 'E1A37D'
 hair=['352325','29202A','472524','2E2026','37212A'][n%5] if not old else 'C2B7A4'
 lens=n in [3,6,9,12,13,16,18,19,23]
 back=child or teen
 front=cream if teen or n in (9,23,24) else cloth
 pants=navy if not n in (7,10,11) else '79533B'
 H=1.05 if baby else 1.86 if child else 2.13 if teen else 2.18
 size=1.21 if baby else 1.06 if child else .94 if old else .985
 torso=group((0,0,0))
 head=group((0,0,H),(-3,0,-4),torso);head.scale=(size,size,size)
 lathe((0,0,0),[(-.586,.04,.04),(-.575,.31,.30),(-.48,.50,.47),(-.32,.624,.564),(-.06,.65,.605),(.22,.65,.58),(.45,.52,.49),(.62,.27,.26),(.65,.02,.02)],skin,head)
 eyes=[];closed=[]
 for side in [-1,1]:
  x=side*.244
  sphere((side*.625,-.012,-.135),(.115,.093,.146),skin,pa=head)
  sphere((side*.65,-.086,-.135),(.055,.026,.073),'EC8870',pa=head)
  eyes.append(sphere((x,-.557,-.103),(.068,.052,.098),'1D1415*',(-3,0,side*19),head))
  eyes.append(sphere((x-.012,-.607,-.064),.018,'FFFDF4',pa=head))
  closed.append(cord([(x-.073,-.56-side*.03,-.112),(x,-.562,-.136),(x+.073,-.56+side*.03,-.111)],.014,ink,head))
  sphere((side*.369,-.473,-.234),(.086,.013,.04),'F48A72',(0,0,side*29),head)
  cord([(x-side*.084,-.59,.057),(x,-.565,.083),(x+side*.072,-.524,.068)],.014,hair,head)
  if lens:
   ring((x,-.635,-.09),.181,.019,'694334+', (90,0,side*9),head)
   cord([(side*.416,-.602,-.085),(side*.566,-.409,-.064),(side*.657,0,-.039)],.022,'653D2B',head)
  if girl and not child:sphere((side*.66,-.074,-.25),.043,'F5CF66+',pa=head)
 if lens:cord([(-.063,-.662,-.061),(0,-.666,-.041),(.063,-.662,-.061)],.017,'714025+',head)
 sphere((0,-.585,-.188),(.055,.046,.04),'FFAE7C',pa=head)
 cord([(-.097,-.532,-.309),(0,-.529,-.35),(.097,-.532,-.308)],.016,'7F3627',head)
 if baby:
  for i in range(3):sphere((-.10+i*.11,-.325,.57),(.071,.155,.063),hair,(23,16,18),head)
  for side in (-1,1):sphere((.435*side,.095,.654),.179,cloth,pa=head)
  sphere((0,.156,.221),(.76,.635,.607),cloth,pa=head)
 else:
  sphere((0,.106,.129),(.698,.64,.618),hair,pa=head)
  sphere((0,-.014,.42),(.68,.61,.402),hair,pa=head)
  if n in (17,21,23):
   for j in range(6):
    x=(j-2.5)*.17
    sphere((x,-.45+x*x,.50+.035*cos(j)),(.175,.164,.18),hair,(9,0,0),head)
   if n in (17,21):
    sphere((0,0,.618),(.692,.659,.296),cloth,pa=head)
    sphere((.012,-.562,.536),(.541,.457,.043),cloth,(7,0,0),head)
    disk((0,-.645,.674),.072,.04,cream,(90,0,0),head)
  elif girl and n in (2,6,12,16,20,22):
   sphere((0,.249,-.12),(.72,.56,.616),hair,pa=head)
   for j in range(7):
    x=(j-3)*.14
    sphere((x,-.55+x*x*.63,.395),(.143,.123,.23),hair,(9,-14,0),head)
  else:
   for j in range(4):
    sphere((-.37+j*.103,-.433-j*.038,.39+j*.074),(.335,.135,.154),hair,(-6,-37+j*4,-9),head)
   sphere((.374,-.44,.46),(.348,.167,.20),hair,(6,36,7),head)
   if not girl and not old:
    sphere((-.10,-.04,.705),(.41,.27,.163),hair,(4,-19,-17),head)
    sphere((.19,.07,.71),(.24,.19,.112),hair,(0,21,3),head)
  for side in (-1,1):
   sphere((side*.587,-.201,.17),(.104,.222,.33 if girl else .24),hair,(19,0,10*side),head)
   if n==4:
    sphere((.623*side,.075,.45),.231,hair,pa=head);ring((.535*side,.066,.39),.17,.036,red,(0,66,0),head)
   if girl and not teen and not old:
    sphere((side*.59,-.28,.01),(.114,.117,.35),hair,(-13,-7*side,5),head)
  if girl:
   if n in (18,22):
    for side in [-1,1]:
     sphere((.608*side,.22,-.27),(.178,.163,.37),hair,(10,side*-22,0),head)
     sphere((.628*side,.13,-.04),.078,red,pa=head)
   elif n not in (2,4,6,12,16,20):
    sphere((.15,.49,.57),(.29,.315,.292),hair,pa=head)
    ring((.136,.397,.541),.274,.032,'CA5230',(59,0,0),head)
   if not old:
    for i in range(2):sphere((-.46,-.523,.24+i*.062),(.10,.039,.023),gold if i else red,(0,21,0),head)
 if old and not girl:
  for side in (-1,1):sphere((side*.081,-.563,-.264),(.09,.038,.032),hair,(0,side*17,0),head)
 if baby:
  sphere((0,0,.366),(.46,.375,.41),cloth,pa=torso)
  for u in (-1,1):
   sphere((.29*u,-.305,.209),(.177,.202,.168),cream,pa=torso)
   sphere((.29*u,-.475,.23),(.117,.064,.10),gold,pa=torso)
   sphere((.416*u,-.14,.46),(.132,.14,.184),cloth,pa=torso)
   sphere((.438*u,-.276,.373),.11,skin,pa=torso)
  sphere((0,-.343,.451),(.20,.039,.195),cream,pa=torso)
  sphere((0,-.381,.438),(.080,.02,.08),red,pa=torso)
  return locals()
 hip=H-.94;shoulder=H-.616
 lathe((0,0,0),[(hip-.28,.28,.214),(hip-.20,.38,.261),(hip+.05,.341,.244),(shoulder,.323,.224),(shoulder+.15,.202,.167)],front,torso)
 if back:
  box((0,.29,hip+.093),(.72,.382,.78),red if not teen else navy,.121,pa=torso)
  for u in (-1,1):
   cord([(u*.244,.35,hip+.3),(u*.235,0,shoulder+.05),(u*.219,-.2,shoulder-.02),(u*.195,-.207,hip-.07)],.052,'AA3923' if not teen else blue,torso)
 if teen:
  for u in (-1,1):box((u*.267,-.128,hip+.052),(.154,.12,.546),cloth,.057,(0,-u*5,u*23),torso)
 if girl and not child and not old:box((.145,-.219,hip+.116),(.159,.035,.149),cream,.011,pa=torso)
 if not child:
  cord([(0,-.269,hip-.17),(0,-.25,hip+.10),(0,-.216,shoulder+.057)],.011,navy if teen else 'C59670',torso)
  for i in range(3):sphere((.03,-.25,hip-.086+.125*i),.024,'FFE3A2',pa=torso)
 for u in (-1,1):
  sphere((u*.108,-.20,shoulder+.025),(.12,.047,.082),cream,(3,-30*u,0),torso)
 if back:
  for u in (-1,1):cord([(u*.215,-.125,shoulder+.06),(u*.144,-.245,shoulder-.009),(0,-.249,shoulder-.127)],.042,red,torso)
  sphere((0,-.274,shoulder-.126),.063,red,pa=torso)
  sphere((.055,-.268,shoulder-.231),(.05,.032,.127),red,(0,-22,0),torso)
 if n in (23,24):
  for u in (-1,1):box((u*.196,-.157,hip+.05),(.201,.123,.50),cloth,.038,(0,-u*9,u*22),torso)
  box((0,-.25,hip+.087),(.09,.04,.35),red,.02,pa=torso)
 if not girl and n in (7,11,15):
  for u in (-1,1):box((u*.154,-.224,hip+.05),(.15,.03,.123),navy,.018,pa=torso)
 arms=[];legs=[]
 length=hip-.11
 for u in [-1,1]:
  leg=group((u*.166,0,hip),(0,-2*u,0))
  leg1=length*.52
  knee=group((0,0,-leg1),pa=leg)
  legs.append((leg,knee,u))
  sphere((0,0,-leg1*.48),(.149,.143,leg1*.77),pants,pa=leg)
  sphere((0,0,-length*.205),(.124,.124,length*.371),cream if child else pants,pa=knee)
  disk((0,0,-length*.20),.121,length*.41,cream if child else pants,pa=knee)
  shoe=group((0,-.06,-(length-leg1)+.016),(0,0,u*6),knee)
  box((0,-.015,-.063),(.269,.416,.083),cream,.046,pa=shoe)
  sphere((0,-.012,-.002),(.147,.226,.116),red if child else '492F29',pa=shoe)
  for j in range(2):box((0,-.09-j*.057,.092-j*.025),(.147,.029,.017),cream,.008,(24,0,0),shoe)
  elbow=.302
  arm=group((u*.309,0,shoulder-.061),(0,-u*12,0),torso)
  lower=group((0,0,-elbow),pa=arm);arms.append((arm,lower,u))
  sphere((0,0,-.134),(.133,.132,.225),cloth,pa=arm)
  disk((0,0,-.227),.136,.073,cream if teen or child else cloth,pa=arm)
  sphere((0,0,-.089),(.109,.112,.178),skin if child or n in (9,10) else cloth,pa=lower)
  sphere((0,-.008,-.229),(.112,.116,.128),skin,pa=lower)
  sphere((-u*.07,-.08,-.209),.05,skin,pa=lower)
 return locals()
def renderAll(n):
 d=cast(n)
 baby=n==0
 height=1.034 if baby else 1.326 if n<=4 or n in (17,18) else 1.48
 span=2.57 if baby else 3.20 if n<=4 or n in (17,18) else 3.49
 head=d['head'];torso=d['torso'];H=d['H']
 def pose(j):
  walking=j>=8
  view(height,span,21,-142 if j>=14 else -52 if walking else -23)
  ph=2*pi*(j-8)/6 if walking else 0
  for e in d['eyes']:e.hide_render=j in (3,6)
  for e in d['closed']:e.hide_render=j not in (3,6)
  head.rotation_euler=(rad(-14 if j in (5,7) else -12 if j==6 else 1),rad(15 if j==6 else -5 if j==4 else 2*cos(ph) if walking else 0),rad(-4 if not walking else -6*sin(ph)))
  torso.rotation_euler.z=.061*sin(ph)
  torso.location.z= .029*cos(2*ph) if walking else -.025 if j==6 else 0
  if baby:return
  for leg,knee,u in d['legs']:
   leg.rotation_euler.x=rad(25*sin(ph)*u if walking else 0)
   knee.rotation_euler.x=rad(-30*max(0,u*cos(ph)) if walking else 0)
   if j==6:leg.rotation_euler.x=.23
  for arm,elbow,u in d['arms']:
   arm.rotation_euler=(rad(-u*22*sin(ph) if walking else 26 if j in (5,7) else 2),rad(-u*12),0)
   elbow.rotation_euler=(rad(18 if walking else 12),0,0)
   if j==4 and u==1:
    arm.rotation_euler=(rad(58),rad(-35),0);elbow.rotation_euler.x=rad(64)
   if j in (5,7):
    arm.rotation_euler.y=rad(-5*u);elbow.rotation_euler=(rad(72 if j==7 and u==1 else 54),rad(22*u),0)
 for j in [0,3,4,6]+(list(range(8,20)) if not baby else [])+[5,7]:
  pose(j)
  if j==5:
   obj=group((0,-.512,H-.885),(-26,0,0),torso)
   for u in (-1,1):
    box((u*.175,0,0),(.359,.078,.48),jade,.025,(0,0,u*12),obj)
    box((u*.17,.07,.01),(.304,.078,.451),cream,.019,(0,0,u*12),obj)
    for z in [.145,.10]:box((u*.175,-.051,z),(.195,.022,.022),gold,.006,(0,0,u*12),obj)
   box((0,-.045,0),(.057,.066,.469),gold,.014,pa=obj)
  if j==7:
   obj.scale=(0,0,0)
   bowl=group((0,-.53,H-.85),pa=torso)
   sphere((0,0,0),(.29,.26,.175),cream,pa=bowl)
   ring((0,0,.081),.252,.018,blue,pa=bowl)
   sphere((0,0,.107),(.209,.21,.11),'FFFADE',pa=bowl)
   for x in (.115,.178):cord([(x,-.11,.116),(x+.165,-.16,.47)],.016,'823322',bowl)
  render('cast%d_%d'%(n,j))
for n in map(int,args()):renderAll(n)

