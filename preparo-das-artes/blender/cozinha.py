import sys; sys.path.insert(0,'/home/user/blender')
from lib import *; import lib
Q=float(sys.argv[1]); lib.THREADS=int(sys.argv[2]); lib.THREADS
random.seed(3)
W,H=int(2000*Q),int(1500*Q)
s=reset(W,H,40 if Q<1 else 56,False); s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
# parede: rebocada em cima, azulejo embaixo; x de -8 a 8, z de 0 a 9; câmera olha para +y
box(0,.2,4.5,20,.2,10,mat('#ffe3b0',.8,bump=.12,scale=5,c2='#fbd89c'),.0)
for i in range(-22,23):
    for j in range(4):
        z=2.95+j*.0; 
        if j<3: box(i*.46,.07,1.75+j*.46,.44,.06,.44,mat(['#fff8ea','#fff8ea','#d9472f'][(i+j)%3],.2,coat=.5),.03)
box(0,.03,3.02,20,.2,.1,wood(axis=0),.03)
# vigas e forro
box(0,-.3,8.45,20,1.4,.5,wood('#8f5426','#63340f',axis=0),.08)
for x in(-7.6,-4.6,4.6,7.6): box(x,-.2,7.5,.45,.5,2,wood('#8f5426','#63340f',axis=2),.06)
# janela com a fazenda
im=bpy.data.images.load('/home/user/blender/vista.png'); m=bpy.data.materials.new('v'); m.use_nodes=True; nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; e=nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=1.0; nt.links.new(t.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0])
wx,wz,ww,wh=-1.25,5.05,2.5,2.4
bpy.ops.mesh.primitive_plane_add(size=1,location=(wx,.06,wz),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(ww,wh,1); o.data.materials.append(m)
wd=wood('#b9763a','#8a4d1d',axis=0); wv=wood('#b9763a','#8a4d1d',axis=2)
for dz in(-wh/2,wh/2): box(wx,-.03,wz+dz,ww+.3,.24,.18,wd,.04)
for dx in(-ww/2,ww/2,0): box(wx+dx,-.03,wz,.18 if dx else .09,.2,wh,wv,.03)
box(wx,-.02,wz,ww,.14,.09,wd,.02); box(wx,-.18,wz-wh/2-.12,ww+.6,.5,.12,wd,.04)
# cortina xadrez
def xadrez():
    m=bpy.data.materials.new('x'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.8; tc=nt.nodes.new('ShaderNodeTexCoord'); L=nt.links.new; sp=nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'],sp.inputs[0]); outs=[]
    for k,f in((0,9),(1,9)):
        a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY'; a.inputs[1].default_value=f; L(sp.outputs[k],a.inputs[0]); c=nt.nodes.new('ShaderNodeMath'); c.operation='PINGPONG'; c.inputs[1].default_value=1; L(a.outputs[0],c.inputs[0]); d=nt.nodes.new('ShaderNodeMath'); d.operation='GREATER_THAN'; d.inputs[1].default_value=.5; L(c.outputs[0],d.inputs[0]); outs.append(d)
    ad=nt.nodes.new('ShaderNodeMath'); ad.operation='ADD'; L(outs[0].outputs[0],ad.inputs[0]); L(outs[1].outputs[0],ad.inputs[1]); dv=nt.nodes.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=2; L(ad.outputs[0],dv.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#fff6ec'); r.color_ramp.elements[1].color=lin('#d2222e'); L(dv.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); return m
X=xadrez()
def pano(x0,x1,z0,z1,y,folds,taper=0,wavy=0):
    nx,nz=90,24; v=[];f=[]; uv=[]
    for j in range(nz+1):
        for i in range(nx+1):
            u,w=i/nx,j/nz; x=x0+(x1-x0)*u; x+=(taper*(1-w)**1.0)*(1-u if taper>0 else u); z=z0+(z1-z0)*w+(wavy*abs(math.sin(u*math.pi*folds)) if j==0 else 0); v.append((x,y-.07*math.sin(u*math.pi*2*folds)*(1.1-.4*w),z)); uv.append((u*abs(x1-x0)*1.0,w*abs(z1-z0)*1.0))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; f.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); l=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: l.data[li].uv=uv[me.loops[li].vertex_index]
    o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); fin(o,X)
pano(wx-1.55,wx+1.55,5.75,6.45,-.28,9,0,.0); pano(wx-1.6,wx-.95,3.95,6.3,-.2,3); pano(wx+.95,wx+1.6,3.95,6.3,-.2,3)
cyl(wx,-.28,6.47,.05,3.5,mat('#c9922c',.25,1),(0,math.pi/2,0)); ball(wx-1.78,-.28,6.47,.1,mat('#c9922c',.25,1)); ball(wx+1.78,-.28,6.47,.1,mat('#c9922c',.25,1))
# vasinho de manjericão no peitoril
def vaso(x,y,z,k=1.):
    cyl(x,y,z+.17*k,.15*k,.34*k,mat('#d2693a',.6),r2=.21*k); 
    for i in range(26): a=random.random()*6.28; r=.24*k*random.random(); ball(x+r*math.cos(a),y+r*math.sin(a),z+(.45+random.random()*.25)*k,.1*k,mat(['#3f9a34','#5fbb45','#2f8028'][i%3],.4),(1,.7,.35),(random.random(),random.random(),a))
vaso(wx-.55,-.24,3.8); vaso(wx+.6,-.24,3.8,.9)
# prateleiras à direita
def prat(x,z,w):
    box(x,-.3,z,w,.62,.12,wood(axis=0),.03)
    for s in(-1,1): box(x+s*(w/2-.25),-.18,z-.2,.09,.34,.32,wood(axis=2),.02)
def pote(x,z,c,r=.19,h=.44): cyl(x,-.3,z+h/2+.06,r,h,mat(c,.2,coat=.7),bevel=.05); cyl(x,-.3,z+h+.1,r*.85,.1,wood(axis=0),bevel=.03)
def pilha(x,z):
    for i in range(5): cyl(x,-.3,z+.1+i*.055,.27,.035,mat('#fffaf0' if i%2 else '#5aa7d6',.2,coat=.6),r2=.31)
def garrafa(x,z,c): lathe([(0,0),(.13,0),(.14,.06),(.14,.42),(.06,.6),(.05,.8),(.06,.82),(0,.82)],mat(c,.1,coat=1),x,-.3,z+.06); cyl(x,-.3,z+.9,.045,.08,mat('#c99a5c',.7))
for (x,z,w) in((2.0,4.35,2.9),(2.0,5.65,2.9),(5.6,4.35,2.7),(5.6,5.65,2.7),(-5.6,4.35,2.9),(-5.6,5.65,2.9)): prat(x,z,w)
pote(.95,4.35,'#ffd43a');pote(1.42,4.35,'#d9472f');pote(1.89,4.35,'#6db04a');garrafa(2.35,4.35,'#4d7d1c');garrafa(2.68,4.35,'#c8961e');pilha(3.1,4.35)
pilha(1.1,5.65);vaso(1.75,-.3,5.7,.9);pote(2.35,5.65,'#5aa7d6',.22,.36);pote(2.9,5.65,'#ffd43a',.18,.5)
for b in(-5.6,5.6):
    pote(b-1,4.35,'#5aa7d6');pote(b-.5,4.35,'#ffd43a');garrafa(b,4.35,'#4d7d1c');pilha(b+.6,4.35); vaso(b-.8,-.3,5.7);pote(b,5.65,'#d9472f');pote(b+.5,5.65,'#6db04a',.17,.5);garrafa(b+1,5.65,'#c8961e')
# panelas de cobre penduradas e réstias de alho
cyl(2.0,-.34,3.95,.035,2.6,mat('#8a8078',.3,1),(0,math.pi/2,0))
for x,r in((1.05,.27),(1.75,.33),(2.55,.25)):
    cyl(x,-.42,3.36-r,r,.13,mat('#d77a3c',.22,1),(math.pi/2,0,0),.04); box(x,-.42,3.58,.07,.05,.6,mat('#d77a3c',.25,1),.02)
for x in(-3.15,3.95):
    for i in range(9): ball(x+(.12 if i%2 else -.12),-.2,5.6-i*.19,.15,mat('#fbf1e2',.45,sss=.1,c2='#e9cfd6',scale=5),(1,1,.95))
    tube([(x,-.15,5.55),(x,-.15,6.3)],.04,mat('#caa45a',.8))
# bandeirinha italiana de papel no alto
cs=['#2f9a48','#ffffff','#d9303a']
for i in range(-14,15):
    x=i*.5; z=7.75-.28*math.cos((i%7-3)/3.5*math.pi/2)
    v=[(x-.2,-.7,z),(x+.2,-.7,z),(x,-.7,z-.46)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],[(0,1,2)]); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); fin(o,mat(cs[i%3],.7),smooth=False)
# fogão a lenha (à esquerda) e armário baixo
box(0,-.35,.75,20,.9,1.5,wood('#c98444','#9a5a25',axis=2),.02)
box(0,-.42,1.5,20,1.1,.14,mat('#f6e7cf',.25,coat=.4),.04)
def panela(x,c,r=.42): cyl(x,-.5,1.86,r,.56,mat(c,.2,coat=.8),bevel=.06); cyl(x,-.5,2.17,r*1.03,.07,mat(c,.2,coat=.8)); ball(x,-.5,2.27,.08,mat('#3a2418',.4)); [torus(x+s*(r+.05),-.5,1.95,.1,.03,mat(c,.2,coat=.8),(math.pi/2,0,0)) for s in(-1,1)]
panela(-2.75,'#c9302a',.45); panela(3.2,'#e6a01f',.38); panela(-5.2,'#3f86b8'); panela(5.8,'#c9302a')
cam((0,-19,4.2),(0,0,4.05),65,None)
s.camera.data.sensor_width=36; s.camera.data.lens=36*19/11.4
area((-5,-7,9),(0,0,3.5),5,620,'#fff0d2'); area((6,-7,6),(0,0,3.5),5,260,'#ffd9b0'); area((0,-9,2),(0,0,4),6,160)
render('/home/user/blender/out_cozinha.png')
