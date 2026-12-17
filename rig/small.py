exec(open('rig/model.py').read())
s.cycles.samples=14
s.render.resolution_x=s.render.resolution_y=240
def start(span=2.3,angle=12,yaw=-16):
 global root
 clean();root=group();view(0,span,angle,yaw)
def pic(n):render('obj_'+n)
def extrude(points,c,d=.14,r=.066):
 coords=[(x,y,z) for y in [-d,d] for x,z in points];n=len(points);faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
 for i in range(n):
  j=(i+1)%n;faces.append((i,i+n,j+n,j))
 m=b.data.meshes.new('shape');m.from_pydata(coords,[],faces);m.update()
 o=b.data.objects.new('raised',m);s.collection.objects.link(o)
 mod=o.modifiers.new('soft','BEVEL');mod.width=r;mod.segments=5
 o.modifiers.new('normals','WEIGHTED_NORMAL')
 return part(o,c)
start(2.31,10,-19)
extrude([(-.745,-.132),(-.18,-.132),(-.397,-1.088),(.792,.158),(.207,.158),(.575,1.058),(-.108,1.052)],'FFB21A*')
pic('zap')
start(2.28)
pts=[]
for i in reversed(range(40)):
 t=i*pi*2/40;pts.append((.061*16*sin(t)**3,.062*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))+.127))
extrude(pts,'E73D31*',.278,.19)
for u in [-1,1]:sphere((u*.376,-.10,.265),(.525,.302,.54),'E73D31*')
sphere((0,-.059,.073),(.589,.346,.561),'E73D31*')
pic('heart')
start(2.43,10,-16)
sphere((0,0,0),.922,'FFBA2D')
for u in [-1,1]:
 sphere((.323*u,-.842,.097),(.09,.091,.16),'452626')
 sphere((.51*u,-.75,-.141),(.139,.037,.072),'F46F25',ang=(0,0,u*28))
cord([(-.256,-.837,-.196),(0,-.846,-.364),(.256,-.837,-.196)],.05,'592D1B')
pic('smile')
start(2.55,22,24)
for row in range(2):
 for j in range(3+row*3):
  x=.37-row*.87;z=-.627+j*.23
  disk((x,row*.28,z),.578,.245,'F29B21+')
  ring((x,row*.28,z+.113),.543,.053,'FFDA56')
coin=group((.417,-.496,.227),(90,-5,-13))
disk((0,0,0),.624,.19,'F1A22F+',pa=coin)
ring((0,0,.08),.552,.057,'FFD66B',pa=coin)
cord([(-.235,.256,.138),(0,.018,.138),(.235,.256,.138)],.061,cream,coin)
for y0 in (0,-.145):box((0,y0,.146),(.442,.057,.053),cream,.019,pa=coin)
box((0,-.139,.15),(.063,.319,.06),cream,.017,pa=coin)
pic('wallet')
start(2.64,21,20)
box((0,0,-.078),(1.87,1.029,1.495),jade,.159)
box((0,-.505,-.079),(1.728,.151,1.24),'20857B',.102)
for j in [-1,1]:
 box((.462*j,-.577,.05),(.53,.107,.788),cream,.06)
 for r in range(3):box((.462*j,-.668,.24-r*.196),(.298,.048,.05),'975426',.019)
pic('book')
start(2.73,16,-29)
for x in [-1,1]:
 ring((.627*x,-.118,-.32),.446,.072,'33201B',(90,0,0))
 disk((.627*x,-.117,-.32),.399,.058,'9E9182+',(90,0,0))
for p in [[(-.62,-.15,-.32),(-.293,-.14,.31),(.481,-.15,.31),(-.056,-.152,-.32),(-.62,-.15,-.32)],[(-.047,-.17,-.32),(-.378,-.17,.474)],[(.62,-.16,-.32),(.396,-.16,.68),(.66,-.16,.766)]]:
 cord(p,.059,red)
box((-.399,-.18,.498),(.42,.20,.127),ink,.06)
pic('bike')
start(2.85,18,22)
gr=group((.043,0,0),(0,27,0))
for z,r in [(-.56,.595),(.00,.452)]:disk((0,0,z),r,.332,'E69738',(90,0,0),gr)
box((0,0,.54),(.189,.162,1.344),'6F391F',.069,pa=gr)
box((0,0,1.14),(.302,.297,.365),'9F4E27',.044,pa=gr)
disk((0,-.18,-.244),.22,.031,ink,(90,0,0),gr)
for i in range(-1,2):cord([(.05*i,-.222,-.757),(.05*i,-.14,1.22)],.011,cream,gr)
pic('guitar')

