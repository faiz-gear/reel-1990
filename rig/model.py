"""Miniature cast and props for the game. Run with Blender in background mode."""
import bpy as b, os, math, sys, time
from mathutils import Vector, Euler
from math import sin, cos, pi, radians as rad
t0=time.time()
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=9
s.cycles.max_bounces=3
s.cycles.diffuse_bounces=2
s.cycles.use_denoising=True
s.render.resolution_x=288
s.render.resolution_y=384
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.film_transparent=True
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new("Sunlit studio")
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.8,.94,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.48
def aim(o,to):
 o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def light(x,y,z,n,k,color):
 l=b.data.lights.new("Light",'AREA');l.energy=n;l.size=k;l.color=color
 o=b.data.objects.new('Lamp',l);s.collection.objects.link(o);o.location=x,y,z
 aim(o,(0,0,1.5))
light(-4,-4,7,590,4,(1,.79,.57))
light(4,-3,3,220,4,(1,.93,.85))
light(1,3,5,820,3,(1,.73,.39))
cam=b.data.objects.new('cam',b.data.cameras.new('cam'))
s.collection.objects.link(cam)
s.camera=cam;cam.data.type='ORTHO'
def view(z=1.42,span=3.38,angle=18,yaw=-22):
 a=rad(angle);y=rad(yaw)
 cam.location=sin(y)*cos(a)*11,-cos(y)*cos(a)*11,z+sin(a)*11
 aim(cam,(0,0,z));cam.data.ortho_scale=span
view()
def color(hex):
 return tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))
mats={}
def mat(c):
 if c in mats:return mats[c]
 m=b.data.materials.new(c);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF')
 base=c[:6]
 bs.inputs['Base Color'].default_value=(*color(base),1)
 bs.inputs['Roughness'].default_value=.23 if c.endswith('*') else .58
 if c.endswith('+'):bs.inputs['Metallic'].default_value=.55
 mats[c]=m;return m
root=None
def part(o,c,ang=(0,0,0),parent=None):
 o.parent=parent or root
 o.rotation_euler=tuple(rad(i) for i in ang)
 if c:o.data.materials.append(mat(c))
 return o
def group(p=(0,0,0),a=(0,0,0),pa=None):
 o=b.data.objects.new('joint',None);s.collection.objects.link(o);o.location=p;return part(o,None,a,pa)
def smooth(o):
 for f in o.data.polygons:f.use_smooth=True
 return o
def sphere(p,r,c,ang=(0,0,0),pa=None):
 b.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,location=p)
 o=smooth(b.context.object);o.scale=(r,r,r) if type(r) in (float,int) else r
 return part(o,c,ang,pa)
def box(p,sz,c,r=.04,ang=(0,0,0),pa=None):
 b.ops.mesh.primitive_cube_add(size=1,location=p)
 o=b.context.object
 for v in o.data.vertices:
  for j in range(3):v.co[j]*=sz[j]
 if r:
  m=o.modifiers.new('soft','BEVEL');m.width=r;m.segments=4
  o.modifiers.new('normals','WEIGHTED_NORMAL')
 return part(o,c,ang,pa)
def disk(p,r,d,c,ang=(0,0,0),pa=None,edge=.018):
 b.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=d,location=p)
 o=b.context.object
 if edge:
  m=o.modifiers.new('bevel','BEVEL');m.width=edge;m.segments=3
  o.modifiers.new('normal','WEIGHTED_NORMAL')
 return part(o,c,ang,pa)
def ring(p,r,t,c,ang=(0,0,0),pa=None):
 b.ops.mesh.primitive_torus_add(major_segments=42,minor_segments=10,major_radius=r,minor_radius=t,location=p)
 return part(smooth(b.context.object),c,ang,pa)
def cord(pts,r,c,pa=None):
 cu=b.data.curves.new('cord','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;cu.use_fill_caps=True
 u=cu.splines.new('BEZIER');u.bezier_points.add(len(pts)-1)
 for v,p in zip(u.bezier_points,pts):
  v.co=p;v.handle_left_type='AUTO';v.handle_right_type='AUTO'
 o=b.data.objects.new('trim',cu);s.collection.objects.link(o);return part(o,c,parent=pa)
def lathe(p,coords,c,pa=None):
 # Sculpted, non-circular cross sections
 N=48;points=[];faces=[]
 for i,(z,x,y) in enumerate(coords):
  for j in range(N):
   a=2*pi*j/N;points.append((x*cos(a),y*sin(a),z))
   k=i*N+j;l=i*N+(j+1)%N
   if i>0:faces.append((k-N,l-N,l,k))
 faces.extend([tuple(reversed(range(N))),tuple(range(len(points)-N,len(points)))])
 m=b.data.meshes.new('form');m.from_pydata(points,[],faces)
 o=b.data.objects.new('form',m);s.collection.objects.link(o);o.location=p
 o.modifiers.new('round','SUBSURF').levels=1
 return part(smooth(o),c,parent=pa)
def clean():
 global root
 root=None
 for o in list(s.objects):
  if o.type not in ('LIGHT','CAMERA'):b.data.objects.remove(o,do_unlink=True)
 b.data.orphans_purge(do_recursive=True)
 mats.clear()
def render(name):
 s.render.filepath=os.path.abspath('frames/'+name+'.png')
 b.ops.render.render(write_still=True)
 print(name,'rendered',round(time.time()-t0,2),flush=True)
def args():return sys.argv[sys.argv.index('--')+1:]
cream='FFF0C9';red='CC3820';gold='F2A538';ink='35252A';jade='176D67';blue='39658E';navy='2D435B';pink='F48467'

