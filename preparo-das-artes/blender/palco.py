import sys; sys.path.insert(0,'/home/user/blender')
from lib import *
def cort(x0,x1,z0,z1,y,n,amp,m,gather=None,flare=0):
    nx,nz=260,50; v=[];f=[]
    for j in range(nz+1):
        for i in range(nx+1):
            u,w=i/nx,j/nz; z=z0+(z1-z0)*w; x=x0+(x1-x0)*u; a=amp
            if gather:
                gz,gx,k=gather; d=abs(w-gz); s=min(1,k+(1-k)*(d/(1-gz if w>gz else gz))**.7); x=gx+(x-gx)*s; a=amp*(.5+.5*s)
            v.append((x,y-a*math.sin(u*math.pi*2*n+.5*math.sin(u*9)),z))
    for j in range(nz):
        for i in range(nx): q=j*(nx+1)+i; f.append((q,q+1,q+nx+2,q+nx+1))
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); return fin(o,m)
def fundo():
    s=reset(1500,1000,44,False); s.world.node_tree.nodes['Background'].inputs[0].default_value=lin('#6a50d8'); s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    cort(-9,9,0,10,.6,22,.16,mat('#4a22b8',.65,c2='#3a1a9c',scale=1))
    for i in range(18): box(0,-.1-i*.42,-.06,20,.4,.12,wood('#d08a48','#9c5a26',1.8,0,.3),.02)
    box(0,.35,8.9,20,.5,.5,mat('#e8a21c',.3),.1)
    for i in range(-16,17): ball(i*.56,.02,8.9,.13,mat('#fff3b8',.3,emit=2.2))
    for i in range(-16,17): ball(i*.56,-7.3,.0,.0001,mat('#fff3b8',.3))
    cam((0,-20,5.2),(0,0,3.9),50); s.camera.data.lens=36*20/13.2
    area((-4,-6,9),(-2,0,1),2,520,'#d9b8ff'); area((4,-6,9),(2,0,1),2,520,'#ffd9a0'); area((0,-10,3),(0,0,3),5,130)
    for x,c in((-3.2,'#b48cff'),(3.2,'#ffc46a'),(0,'#8fa8ff')): l=bpy.data.lights.new('s','SPOT'); l.energy=900; l.spot_size=.55; l.spot_blend=.8; l.color=lin(c)[:3]; o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.location=(x*1.4,-5,10); o.rotation_euler=(Vector((x*.7,.4,3))-o.location).to_track_quat('-Z','Y').to_euler()
    render('/home/user/blender/out/palco.png')
def lateral():
    s=reset(420,1000,40); m=mat('#d3122c',.55,c2='#b80d25',scale=1); cort(-1.6,1.6,0,9,0,8,.13,m,(.36,-1.25,.3)); 
    torus(-1.15,0,9*.36,.56,.13,mat('#f0b02a',.3),(0,0,0),(1,.6,1.5))
    cam((0,-20,4.5),(0,0,4.5),50,9.1); s.camera.data.ortho_scale=9.1
    area((-3,-6,9),(0,0,5),3,500); area((4,-6,4),(0,0,4),3,260,'#ffc9a0'); render('/home/user/blender/out/cortina.png')
def cadeira():
    s=reset(360,260,40); m=mat('#d01c34',.7,bump=.1,scale=30,c2='#bd142b'); box(0,0,.45,2.3,.5,1.9,m,.22); lathe([(0,0),(0,0)],m) if 0 else None
    o=ball(0,0,1.15,1.13,m,(1,.24,.42)); box(0,-.27,.35,1.75,.1,1.3,mat('#b30f27',.7),.05)
    cam((0,-10,.9),(0,0,.62),50,2.5); area((-3,-4,5),(0,0,.8),2,170); area((3,-4,2),(0,0,.6),2,60,'#ffc9a0'); render('/home/user/blender/out/cadeira.png')
def pulpito():
    s=reset(520,460,40); g=mat('#e0912a',.35,c2='#c87a1c',scale=2); p=mat('#5a22b4',.45); b=mat('#fff0a8',.3,emit=2.4); y=mat('#ffc81e',.3)
    box(0,0,1.0,3.0,1.0,1.75,p,.08); box(0,-.05,2.0,3.5,1.3,.3,g,.12); box(0,-.02,.08,3.15,1.12,.18,g,.06)
    for x in(-1.42,1.42): box(x,-.5,1.0,.3,.14,1.75,g,.05)
    box(0,-.5,1.74,2.6,.13,.24,g,.05)
    for i in range(7): ball(-1.23+i*.41,-.6,1.74,.075,b)
    for x in(-1.42,1.42):
        for z in(.4,.75,1.1,1.45): ball(x,-.6,z,.075,b)
    import bmesh
    bm=bmesh.new(); vs=[bm.verts.new((math.sin(k*math.pi/5)*(.44 if k%2==0 else .2),-.6,.93+math.cos(k*math.pi/5)*(.44 if k%2==0 else .2))) for k in range(10)]
    bm.faces.new(vs); me=bpy.data.meshes.new('st'); bm.to_mesh(me); o=bpy.data.objects.new('st',me); bpy.context.collection.objects.link(o); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.12; m.offset=0; m=o.modifiers.new('b','BEVEL'); m.width=.04; m.segments=3; o.data.materials.append(y)
    torus(0,-.52,.93,.58,.035,mat('#d9a0ff',.3),(math.pi/2,0,0))
    cam((0,-12,2.6),(0,0,1.05),50,3.75); area((-3,-6,5),(0,0,1),3,330); area((4,-5,2),(0,0,1),2,120,'#ffd0a0'); render('/home/user/blender/out/pulpito.png')
globals()[sys.argv[1]]()
