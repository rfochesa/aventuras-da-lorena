import bpy, math, random, sys
from mathutils import Vector
def reset(w,h,spp=48,transp=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True
    s.cycles.max_bounces=5; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transp; s.render.threads_mode='FIXED'; s.render.threads=THREADS
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,.95,.88,1); bg.inputs[1].default_value=.55
    return s
THREADS=4
M={}
def lin(h):
    h=h.lstrip('#'); f=lambda c:((c+.055)/1.055)**2.4 if c>.04045 else c/12.92; return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(c,rough=.45,metal=0,sss=0,bump=0,scale=8,c2=None,coat=0,emit=0):
    k=(c,rough,metal,sss,bump,scale,c2,coat,emit)
    if k in M and M[k].name in bpy.data.materials: return M[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=lin(c); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.1,.05,.03)
    if emit: I['Emission Color'].default_value=lin(c); I['Emission Strength'].default_value=emit
    if bump or c2:
        tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=4; nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        if bump: bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05; nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],I['Normal'])
        if c2:
            r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.4; r.color_ramp.elements[1].position=.62; r.color_ramp.elements[0].color=lin(c); r.color_ramp.elements[1].color=lin(c2); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],I['Base Color'])
    M[k]=m; return m
def wood(c1='#a8672f',c2='#7a4319',scale=2.2,axis=0,rough=.42):
    k=('wood',c1,c2,scale,axis)
    if k in M and M[k].name in bpy.data.materials: return M[k]
    m=bpy.data.materials.new('wood'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); s=[9,9,9]; s[axis]=.8; mp.inputs['Scale'].default_value=s; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6; n.inputs['Distortion'].default_value=1.2
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=lin(c2); r.color_ramp.elements[1].color=lin(c1)
    L=nt.links.new; L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); L(n.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color'])
    M[k]=m; return m
def fin(o,m,bevel=0,sub=0,smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel: x=o.modifiers.new('b','BEVEL'); x.width=bevel; x.segments=4
    if sub: x=o.modifiers.new('s','SUBSURF'); x.levels=x.render_levels=sub
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def box(x,y,z,sx,sy,sz,m,bevel=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,min(bevel,min(sx,sy,sz)*.45))
def ball(x,y,z,r,m,s=(1,1,1),rot=(0,0,0),seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,m)
def cyl(x,y,z,r,h,m,rot=(0,0,0),bevel=.02,r2=None,seg=56):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=seg,radius=r,depth=h,location=(x,y,z),rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r2,depth=h,location=(x,y,z),rotation=rot)
    return fin(bpy.context.object,m,bevel)
def torus(x,y,z,R,r,m,rot=(0,0,0),s=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,m)
def lathe(pts,m,x=0,y=0,z=0,seg=72):
    v=[];f=[]
    for r,h in pts:
        for i in range(seg): a=2*math.pi*i/seg; v.append((r*math.cos(a),r*math.sin(a),h))
    for k in range(len(pts)-1):
        for i in range(seg): j=(i+1)%seg; f.append((k*seg+i,k*seg+j,(k+1)*seg+j,(k+1)*seg+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location=(x,y,z); return fin(o,m,sub=1)
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def blob(x,y,z,r,m,s=(1,1,1),amt=.25,scale=1.,seed=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=s
    t=bpy.data.textures.new('t','CLOUDS'); t.noise_scale=scale*r; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=amt*r; d.mid_level=.5; d.texture_coords='GLOBAL' if seed else 'LOCAL'; return fin(o,m)
def cam(loc,look,lens=50,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    bpy.context.scene.camera=o; return o
def area(loc,look,size,power,col='#fff3df'):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=lin(col)[:3]; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
