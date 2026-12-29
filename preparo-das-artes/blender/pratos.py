import sys; sys.path.insert(0,'/home/user/blender')
from lib import *; import lib
names=sys.argv[1].split(','); lib.THREADS=2; random.seed(4)
SZ=300
red='#c8261a'; 
def base(plate=True):
    s=reset(SZ,SZ,40); cam((0,-6.2,4.3),(0,0,.38),76); area((-3,-3,5),(0,0,0),3,255); area((4,-1,3),(0,0,0),3,120,'#ffd9b0'); area((0,4,4),(0,0,.3),3,160)
    if plate: lathe([(0,.02),(.75,.02),(.95,.05),(1.3,.16),(1.5,.24),(1.53,.27),(1.48,.27),(1.28,.2),(.95,.1),(.7,.07),(0,.07)],mat('#fffaf0',.18,coat=.6)); torus(0,0,.245,1.41,.018,mat('#d02c2c',.3))
def leaf(x,y,z,r=.2,a=0,m=None,tilt=.4):
    o=ball(x,y,z,r,m or mat('#3f9a34',.35,sss=.1,c2='#5fbb45',scale=5),(1,.55,.13),(tilt,-.25,a)); return o
def manjericao(x,y,z,k=1.):
    for i in range(3): a=i*2.1+.4; leaf(x+.13*k*math.cos(a),y+.13*k*math.sin(a),z+.03,.17*k,a)
sauce=lambda:mat('#cf2d16',.22,sss=.15,bump=.35,scale=7,c2='#b01f10',coat=.4)
cheese=lambda:mat('#ffd44d',.3,sss=.3,bump=.2,scale=5,c2='#ffc02e')
cream=lambda:mat('#fff3cf',.3,sss=.3)
def gratin(): return mat('#ffc94a',.3,sss=.25,bump=.5,scale=4,c2='#e0852a',coat=.3)
def lasanha():
    base(); z=.12
    for i in range(4):
        box(0,0,z+.05,1.62,1.2,.09,mat('#f7d27a',.4,sss=.2),.035,(0,0,.03*(i%2))); z+=.09
        blob(0,0,z+.06,.8,sauce() if i%2==0 else mat('#b5441f',.4,bump=.8,scale=9,c2='#8d2f14'),(1.12,.86,.19),.2,.35,i+1); z+=.12
        blob(0,0,z+.02,.8,cream(),(1.1,.84,.1),.16,.3,i+2); z+=.05
    blob(0,0,z+.05,.8,gratin(),(1.16,.9,.17),.2,.3,3)
    for x,y,l in((-.6,-.62,.34),(-.2,-.65,.5),(.3,-.65,.3),(.62,-.6,.45)): ball(x,y,z-l/2+.05,.1,gratin(),(1,.7,l*5))
    manjericao(.05,-.05,z+.2,1.3)
def massa():
    base(); m=mat('#ffd873',.33,sss=.2)
    for i in range(46):
        R=random.uniform(.35,.95); z=.14+(1-R)*.55+random.random()*.09; a0=random.random()*6; tl=random.uniform(-.16,.16)
        tube([(R*math.cos(a0+t*.45),R*.95*math.sin(a0+t*.45),z+tl*math.sin(t*.45)+.05*math.sin(t*1.7+i)) for t in range(13)],.042,m)
    blob(0,0,.62,.56,sauce(),(1.05,1,.42),.3,.5,2)
    for i in range(6): a=i*1.05; blob(.36*math.cos(a),.34*math.sin(a),.72,.17,mat('#8a4322',.5,bump=.7,scale=9,c2='#6a2f15'),amt=.3,seed=i)
    blob(0,-.04,.92,.2,cream(),(1.2,1,.4),.5,.3,3); manjericao(.02,0,1.0,1.1)
def sopa():
    base(False); lathe([(0,.02),(.6,.02),(.7,.1),(1.15,.45),(1.42,.85),(1.45,.9),(1.38,.9),(1.1,.52),(.6,.2),(0,.16)],mat('#c93a2b',.2,coat=.7)); cyl(0,0,.7,1.25,.06,mat('#e88a2a',.15,sss=.2,c2='#f0a23c',scale=3,coat=.6))
    for i in range(22):
        a=random.random()*6.28;r=1.05*math.sqrt(random.random()); x,y=r*math.cos(a),r*math.sin(a); k=i%4
        if k==0: cyl(x,y,.76,.17,.09,mat('#ff7d1a',.35,sss=.2),(random.uniform(-.4,.4),.2,0))
        elif k==1: box(x,y,.77,.24,.22,.18,mat('#ffe08a',.4,sss=.2),.05,(.3,.2,a))
        elif k==2: leaf(x,y,.78,.15,a)
        else: tube([(x+.1*math.cos(t),y+.1*math.sin(t),.77) for t in(0,1,2,3)],.05,mat('#ffe9a8',.4))
    torus(0,0,.9,1.42,.05,mat('#e2543f',.2,coat=.7))
def polenta():
    base(); lathe([(0,.62),(.5,.6),(.85,.5),(1.05,.3),(1.12,.1),(1.1,.08)],mat('#ffc928',.4,sss=.25,bump=.25,scale=6,c2='#ffb81a'))
    blob(0,0,.63,.62,sauce(),(1.1,1.05,.22),.3,.5,2)
    for a in(.6,2,3.6,4.6,5.5): ball(.72*math.cos(a),.72*math.sin(a),.5,.13,sauce(),(1,1,1.3))
    for i in range(7): a=i*.9; blob(.32*math.cos(a),.3*math.sin(a),.76,.14,mat('#8a4322',.5,bump=.7,scale=9,c2='#6a2f15'),amt=.3,seed=i)
    for i in range(26): x,y=random.gauss(0,.25),random.gauss(0,.25); box(x,y,.86+random.random()*.05,.16,.025,.025,cream(),.01,(0,random.uniform(-.3,.3),random.random()*3))
    manjericao(.05,0,.95,1.1)
def galeto():
    base(); sk=mat('#d9822b',.25,sss=.2,bump=.25,scale=5,c2='#b8591a',coat=.6)
    ball(0,.1,.62,.68,sk,(1.18,.95,.8)); ball(-.32,-.2,.72,.4,sk,(1,1,.85)); ball(.32,-.2,.72,.4,sk,(1,1,.85))
    for s in(-1,1):
        ball(s*.66,-.42,.44,.33,sk,(1.25,.9,.85),(0,.35*s,-.6*s)); cyl(s*.98,-.74,.5,.075,.42,mat('#f3e3c5',.4),(1.25,0,s*.75),.02); ball(s*1.09,-.9,.55,.1,mat('#fff3dc',.4)); ball(s*.8,.25,.62,.24,sk,(1.1,.7,.6),(0,0,s*.5))
    for x,y in((-1.02,.2),(1.05,.15),(-.25,-.98),(.3,-1.0)): ball(x,y,.26,.17,mat('#f0b545',.35,c2='#d98d2a',sss=.2),(1.1,.9,.8))
    for i in range(6): leaf(-.15+i*.07,-.45+.03*i,1.05-.03*i,.13,i*1.3)
    leaf(-.65,-.85,.3,.25,.5);leaf(.7,-.95,.3,.22,2.6)
def bife():
    base(); blob(-.28,.05,.24,.72,mat('#8b4522',.35,bump=.4,scale=6,c2='#6d3014',coat=.4),(1.1,.85,.24),.22,1.,2)
    for i in range(3): box(-.72+i*.42,.02,.4,.05,.62,.03,mat('#3d1a0c',.5),.01,(0,0,.5))
    blob(-.3,-.05,.43,.32,mat('#fffdf6',.25,sss=.2,coat=.4),(1.25,1.1,.14),.3,.8,3); ball(-.28,-.06,.47,.16,mat('#ffb000',.15,sss=.2,coat=.8),(1,1,.75))
    for i in range(16): box(.78+random.gauss(0,.15),.1+random.gauss(0,.3),.2+random.random()*.32,.12,.62,.12,mat('#ffcf4f',.4,sss=.15,c2='#f2ae2f',scale=3),.025,(random.uniform(-.3,.3),random.uniform(-.3,.3),random.uniform(-1,1)))
    leaf(.1,-.85,.24,.3,.3);leaf(.4,-.9,.26,.26,2.8); 
    for x in(.05,.4): cyl(x,-.92,.34,.2,.07,mat('#e5341f',.25,sss=.2),(.35,.1,0))
def salada():
    base(False); lathe([(0,.02),(.6,.02),(.72,.1),(1.15,.4),(1.42,.78),(1.45,.82),(1.38,.82),(1.1,.46),(.6,.18),(0,.14)],mat('#fffaf0',.2,coat=.6)); torus(0,0,.81,1.41,.03,mat('#d02c2c',.3))
    for i in range(46):
        a=i*2.4;r=1.12*math.sqrt(i/46); g=mat(['#6fc13f','#8bd455','#57a835'][i%3],.35,sss=.2,c2='#a6e070',scale=2); o=blob(r*math.cos(a),r*math.sin(a),.72+(1.1-r)*.35,.34,g,(1,.75,.16),.9,.35,i+1,(random.uniform(-.7,.7),random.uniform(-.7,.7),a))
    for i in range(9): a=i*.72+.2; r=.35+.5*(i%2); cyl(r*math.cos(a),r*math.sin(a)-.05,1.1-r*.22,.23,.09,mat('#e5341f',.2,sss=.2,coat=.5),(random.uniform(.2,.6),random.uniform(-.3,.3),0),.03); 
    for i in range(6): a=i*1.05+.6; r=.72; torus(r*math.cos(a),r*math.sin(a),1.05,.15,.03,mat('#f3e6f4',.25,sss=.2),(.5,.2,0))
    for i in range(6): a=i*1.1; ball(.55*math.cos(a),.55*math.sin(a)-.1,1.12,.09,mat('#3a2a3a',.2,coat=.6))
def esfregola():
    base(); cyl(0,0,.26,1.12,.32,mat('#d99a45',.6,bump=.9,scale=7,c2='#c07c2d'),bevel=.08)
    for i in range(230): a=i*2.4; r=1.1*math.sqrt(i/230); blob(r*math.cos(a),r*math.sin(a),.43+random.random()*.07,random.uniform(.06,.115),mat(['#e8b25c','#dca046','#f0c274'][i%3],.65),amt=.5,seed=i+1) if i%1==0 else 0
    for i in range(11): a=i*.571+.2; r=.82 if i<8 else .3; ball(r*math.cos(a*1.38),r*math.sin(a*1.38),.58,.14,mat('#a65e2c',.5,bump=.3,scale=12,c2='#8a4a20'),(1.35,.75,.5),(0,0,a*1.38))
def pizza():
    base(); cyl(0,0,.2,1.28,.12,mat('#e9b566',.5),bevel=.05); torus(0,0,.27,1.18,.13,mat('#eab35d',.5,bump=.3,scale=4,c2='#cf8a38')); cyl(0,0,.28,1.1,.05,sauce()); blob(0,0,.31,1.05,cheese(),(1,1,.06),.25,.35,2)
    for i in range(13): a=i*2.4; r=.93*math.sqrt((i+.4)/13); cyl(r*math.cos(a),r*math.sin(a),.4,.17,.07,mat('#ff7a16',.3,sss=.25,coat=.3),(random.uniform(-.15,.15),random.uniform(-.15,.15),0),.025); cyl(r*math.cos(a),r*math.sin(a),.435,.07,.02,mat('#ffa24a',.3),bevel=.005)
    for i in range(5): a=i*1.25+.5; leaf(.55*math.cos(a),.55*math.sin(a),.45,.15,a)
def flores():
    salada.__globals__['random'].seed(8); base()
    for i in range(30): a=i*2.4;r=1.1*math.sqrt(i/30); blob(r*math.cos(a),r*math.sin(a),.2+(1.1-r)*.32,.36,mat(['#6fc13f','#8bd455','#57a835'][i%3],.35,sss=.2,c2='#a6e070',scale=2),(1,.75,.16),.9,.35,i+1,(random.uniform(-.6,.6),random.uniform(-.6,.6),a))
    for i in range(7):
        a=i*.9;r=.0 if i==0 else .72; x,y,z=r*math.cos(a),r*math.sin(a)-.05,.72-r*.22+.05; c=['#ff5fa8','#ffd23a','#ffffff','#c77bff'][i%4]
        for k in range(6): b=k*1.047; ball(x+.15*math.cos(b),y+.15*math.sin(b),z,.12,mat(c,.35,sss=.25),(1,.75,.3),(.25*math.sin(b),-.25*math.cos(b),b))
        ball(x,y,z+.05,.08,mat('#ff9d1c' if c!='#ffd23a' else '#8a4a1c',.4))
    for i in range(6): a=i*1.05+.5; cyl(1.0*math.cos(a),1.0*math.sin(a),.36,.15,.07,mat('#ff7a16',.3,sss=.2),(.4,.2,0),.02)
def cam2(): s=reset(SZ,SZ,40); cam((0,-6.5,2.6),(0,0,.98),82); area((-3,-3,5),(0,0,1),3,270); area((4,-1,3),(0,0,1),3,130,'#ffd9b0'); area((0,4,4),(0,0,1),3,170)
def saco(txt,col,cont):
    cam2(); m=mat(col,.75,bump=.25,scale=9); lathe([(0,0),(.62,0),(.78,.12),(.84,.6),(.8,1.15),(.7,1.45),(.76,1.62),(.7,1.64),(.62,1.5),(0,1.48)],m); blob(0,0,1.52,.6,mat(cont,.8,bump=.4,scale=10),(1.02,1.02,.42),.12,.5,2)
    torus(0,0,1.42,.71,.05,mat('#c23a2a',.5)); box(0,-.845,.72,.95,.05,.46,mat('#fff6e2',.6),.02)
    c=bpy.data.curves.new('t','FONT'); c.body=txt; c.size=.27; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.012; c.materials.append(mat('#5a2a12',.5)); o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); o.location=(0,-.885,.72); o.rotation_euler=(math.pi/2,0,0)
def i_farinha(): saco('Farinha','#f3e2bd','#ffffff')
def i_fuba(): saco('Fubá','#e9b64c','#ffd43a')
def i_acucar(): saco('Açúcar','#bfe0f2','#ffffff')
def i_massa():
    cam2(); m=mat('#ffd66b',.35,sss=.2)
    for i in range(70): a=random.random()*6.28; r=.36*math.sqrt(random.random()); x,y=r*math.cos(a),r*math.sin(a); cyl(x*1.25+0,y*1.25,1,.045,1.9,m,(y*.35,-x*.35+.0,0),.0,seg=10)
    cyl(0,0,1,.44,.36,mat('#c92c24',.5),bevel=.03)
def i_molho():
    cam2(); lathe([(0,0),(.68,0),(.74,.08),(.74,1.2),(.6,1.42),(.56,1.46),(0,1.46)],mat('#cf2d16',.12,sss=.1,coat=1,c2='#b81f0f',scale=3)); cyl(0,0,1.62,.62,.3,mat('#f4f0e4',.3),bevel=.05); cyl(0,0,.65,.765,.6,mat('#fff6e2',.6),bevel=.02)
    ball(0,-.78,.66,.2,mat('#e5341f',.25)); leaf(-.06,-.82,.88,.1,.6,tilt=1.2); leaf(.08,-.82,.88,.1,2.4,tilt=1.2)
def i_capim():
    cam2()
    for i in range(60): a=random.random()*6.28;r=.35*random.random();x,y=r*math.cos(a),r*math.sin(a);h=random.uniform(1,1.9);k=random.uniform(.4,1.4); tube([(x*.4,y*.4,0),(x,y,h*.45),(x*(1+k),y*(1+k),h*.8),(x*(1+2.2*k),y*(1+2.2*k),h*.95)],.035,mat(['#57b030','#7bcf45','#469a28'][i%3],.4,sss=.2))
    torus(0,0,.42,.24,.06,mat('#c23a2a',.5))
def prato(): base()
def tampa():
    s=reset(SZ,SZ,40); cam((0,-6.2,4.3),(0,0,.38),76); area((-3,-3,5),(0,0,0),2,300); area((4,-1,3),(0,0,0),2,160,'#ffd9b0'); area((0,-5,1),(0,0,.5),2,60); area((0,4,4),(0,0,.3),3,160); s.world.node_tree.nodes['Background'].inputs[1].default_value=1.
    m=mat('#e6e2dc',.16,1); lathe([(1.36,.2),(1.4,.24),(1.33,.3),(1.27,.55),(1.08,.92),(.72,1.2),(.3,1.34),(0,1.36)],m); torus(0,0,.24,1.37,.05,m); cyl(0,0,1.42,.07,.14,m); ball(0,0,1.56,.14,mat('#d9a02b',.2,1))
def balcao():
    s=reset(1800,520,40); cam((0,-6.2*3,4.3*3),(0,0,0),50,14); m=wood('#c07f42','#8e5324',1.6,0,.35)
    for i in range(4): box(0,-1.05+i*.7,0,20,.69,.22,m,.05)
    for i in range(-12,13): box(i*.82,-1.33,-1.6,.8,.12,3,wood('#a8672f','#7a4319',1.8,2),.05)
    box(0,-1.42,-.2,20,.12,.2,m,.05)
    area((-5,-5,8),(0,0,0),6,900); area((6,-3,5),(0,0,0),5,350,'#ffd9b0')
def tigela(m2='#fffaf0'): lathe([(0,.02),(.5,.02),(.6,.08),(.95,.4),(1.12,.78),(1.14,.82),(1.07,.82),(.9,.44),(.5,.16),(0,.14)],mat(m2,.2,coat=.6))
def agn(x,y,z,k=1.,a=0.,m=None):
    m=m or mat('#ffdf8a',.35,sss=.25,c2='#f7cf6c',scale=3); o=torus(x,y,z,.115*k,.062*k,m,(.35,.15,a),(1,1,1.05)); ball(x-.13*k*math.sin(a),y+.13*k*math.cos(a),z+.03*k,.085*k,m,(1.25,.5,1.1),(.3,0,a)); ball(x+.02,y,z+.02,.075*k,m)
def agnoline():
    base(False); lathe([(0,.02),(.6,.02),(.7,.1),(1.15,.45),(1.42,.85),(1.45,.9),(1.38,.9),(1.1,.52),(.6,.2),(0,.16)],mat('#fffaf0',.2,coat=.7)); torus(0,0,.9,1.42,.04,mat('#d02c2c',.25)); cyl(0,0,.7,1.25,.06,mat('#eebc4a',.1,sss=.2,c2='#f5cf69',scale=2,coat=.8))
    for i in range(30): a=i*2.4; r=1.02*math.sqrt((i+.3)/30); agn(r*math.cos(a),r*math.sin(a),.78+random.random()*.07,1.25,random.random()*6.3)
    for i in range(26): a=random.random()*6.28;r=1.1*math.sqrt(random.random()); leaf(r*math.cos(a),r*math.sin(a),.9,.045,a)
    for i in range(34): x,y=random.gauss(0,.2),random.gauss(0,.2)-.05; box(x,y,1.0+random.random()*.06,.15,.024,.024,cream(),.008,(0,random.uniform(-.3,.3),random.random()*3))
    manjericao(.0,.05,1.07,1.)
def i_agnoline():
    cam2(); tigela('#c93a2b')
    for i in range(34): a=i*2.4; r=.85*math.sqrt(i/34); agn(r*math.cos(a),r*math.sin(a),.82+(.85-r)*.5,1.2,random.random()*6.3)
def i_caldo():
    cam2(); lathe([(0,0),(.85,0),(.92,.06),(.94,1.05),(.98,1.09),(.9,1.09),(.88,1.0),(.86,.2),(0,.15)],mat('#c93a2b',.2,coat=.7)); cyl(0,0,.92,.9,.05,mat('#efb842',.1,coat=.8,c2='#f7d06a',scale=2)); [torus(s*1.03,0,.8,.14,.045,mat('#c93a2b',.2,coat=.7),(math.pi/2,0,0)) for s in(-1,1)]
    for i in range(9): a=i*2.4;r=.7*math.sqrt(i/9); ball(r*math.cos(a),r*math.sin(a),.95,.1,mat('#ff8a24' if i%2 else '#5fbb45',.35),(1,1,.35))
def i_alface():
    cam2()
    for i in range(34):
        t=i/34; a=i*2.4; r=.25+.5*t; blob(r*math.cos(a),r*math.sin(a),.95-.35*t,.5,mat(['#7fce48','#9ade62','#63b63a'][i%3],.38,sss=.25,c2='#b7ea82',scale=2),(.85,.2,1.05),.75,.35,i+1,(-.5*t,.0,a+math.pi/2))
def i_batata():
    cam2(); m=mat('#d9a559',.6,bump=.15,scale=6,c2='#c68f45'); blob(-.42,.1,.5,.55,m,(1.15,.85,.85),.2,1.2,1,(0,.3,.4)); blob(.48,.05,.45,.5,m,(1.1,.85,.85),.2,1.2,2,(0,-.4,.2)); blob(.0,-.1,1.05,.5,m,(1.25,.85,.8),.2,1.2,3,(0,.1,-.2))
def i_alho():
    cam2(); m=mat('#fbf3ea',.4,sss=.2,c2='#ecd5e2',scale=3)
    for i in range(7): a=i*.9; ball(.3*math.cos(a),.3*math.sin(a),.62,.48,m,(.72,.72,1.15))
    tube([(0,0,1.0),(.02,0,1.3),(.1,0,1.62)],.1,m); ball(.78,-.4,.3,.27,m,(.8,.7,1.2),(.3,.6,0))
def i_frango():
    cam2(); m=mat('#f6c6a0',.35,sss=.35,bump=.2,scale=9,c2='#efb48c',coat=.3); ball(0,.1,.85,.75,m,(1.1,.95,.95)); ball(-.3,-.25,1.0,.42,m); ball(.3,-.25,1.0,.42,m)
    for s in(-1,1): ball(s*.68,-.4,.5,.36,m,(1.2,.85,.85),(0,.35*s,-.6*s)); cyl(s*1.02,-.68,.5,.09,.36,mat('#fff3dc',.4),(1.25,0,s*.75)); ball(s*1.1,-.82,.52,.12,mat('#fff3dc',.4)); ball(s*.8,.2,1.0,.26,m,(.7,.7,1.2),(0,-.4*s,0))
def i_bife():
    cam2(); o=blob(0,0,.85,.95,mat('#d9363a',.3,sss=.2,bump=.15,scale=3,c2='#b8242c',coat=.4),(1.,.26,.82),.25,1.2,2); blob(0,.06,.85,1.03,mat('#ffe9d2',.4,sss=.2),(1.,.24,.83),.25,1.2,2); torus(-.25,-.27,.95,.15,.055,mat('#fff3dc',.4),(math.pi/2,0,0))
def cheia(m,n,k,cor): 
    tigela(cor)
    for i in range(n): a=i*2.4; r=.92*math.sqrt(i/n); ball(r*math.cos(a),r*math.sin(a),.76+(.92-r)*.38+random.random()*.05,k,m,(1.35,.85,.8),(random.random(),random.random(),a))
def i_feijao(): cam2(); cheia(mat('#2c1a1c',.2,coat=.7),150,.09,'#e9c07a')
def i_linguica():
    cam2(); m=mat('#b5382a',.3,bump=.15,scale=12,c2='#96281f',coat=.5)
    for z,x in((.35,0),(.8,.05),(1.22,-.02)): tube([(-.95+x,0,z+.22),(-.5+x,-.1,z),(0+x,-.14,z-.06),(.5+x,-.1,z),(.95+x,0,z+.22)],.2,m); [ball(s*.95+x,0,z+.22,.2,m) for s in(-1,1)]; [ball(s*1.13+x,0,z+.32,.06,m) for s in(-1,1)]
def i_couve():
    cam2(); 
    for i in range(9): a=(i-4)*.24; blob(math.sin(a)*.85,.02*i,.55+math.cos(a)*.55,.48,mat(['#2f8a35','#3d9c3f'][i%2],.4,sss=.1,c2='#4fae46',scale=2),(.75,.14,1.15),.8,.3,i+1,(0,a,0)); tube([(math.sin(a)*.2,-.12,.1),(math.sin(a)*.8,-.12,.5+math.cos(a)*.5)],.035,mat('#c9e6a8',.4))
    torus(0,-.02,.28,.26,.06,mat('#c23a2a',.5))
def i_laranja():
    cam2(); m=mat('#ff9416',.4,bump=.12,scale=30,sss=.2); ball(-.3,.15,.72,.68,m); cyl(-.3,.15,1.4,.05,.1,mat('#5a7a2a',.5)); leaf(-.1,.1,1.45,.25,.2); cyl(.55,-.45,.55,.55,.2,m,(math.pi/2-.15,0,.15),.06); cyl(.56,-.56,.55,.5,.03,mat('#fff0c9',.4),(math.pi/2-.15,0,.15),.01)
    for i in range(8): a=i*math.pi/4; ball(.56+.25*math.cos(a),-.575,.55+.25*math.sin(a),.17,mat('#ffab2e',.25,sss=.3,coat=.4),(1.25,.16,.62),(0,-a,0))
def i_brocolis():
    cam2(); st=mat('#a8cf6a',.45,sss=.15); lathe([(0,0),(.26,0),(.24,.4),(.36,.8),(0,.9)],st); 
    for i in range(17): a=i*2.4;r=.72*math.sqrt(i/17); z=1.32-r*.6; tube([(0,0,.5),(r*.6*math.cos(a),r*.6*math.sin(a),.8),(r*math.cos(a),r*math.sin(a),z)],.09,st); blob(r*math.cos(a),r*math.sin(a),z+.05,.32,mat('#3c9a35',.55,bump=1.,scale=22,c2='#2d7f2c'),amt=.35,scale=.4,seed=i+1)
def i_manteiga(): cam2(); box(0,0,.16,2.1,1.2,.12,mat('#fffaf0',.2,coat=.6),.05); m=mat('#ffe066',.3,sss=.35); box(.12,0,.58,1.35,.72,.7,m,.09); box(-.78,-.02,.42,.16,.72,.62,m,.05,(0,-.35,0))
def i_folhas():
    cam2()
    for i in range(6): box(random.uniform(-.05,.05),0,.35+i*.15,1.75,1.5,.07,mat('#ffd978',.4,sss=.25,c2='#f8cd64',scale=2),.03,(0,0,.6+random.uniform(-.1,.1)))
def i_bota():
    cam2(); m=mat('#9a5a2a',.45,bump=.1,scale=6,c2='#84491f',coat=.2); lathe([(0,.2),(.42,.2),(.42,1.55),(.46,1.6),(.38,1.6),(.36,1.2),(0,1.1)],m,.3,0); ball(-.3,-.05,.42,.45,m,(1.45,.95,.75)); box(-.15,-.03,.1,1.75,.85,.18,mat('#3c2415',.6),.08); torus(.3,0,1.58,.43,.06,mat('#e2b06a',.5))
    for i in range(4): cyl(.02-i*.13,-.36+i*.04,1.25-i*.2,.03,.42,mat('#ffe9b8',.5),(math.pi/2,.0,1.2))
def i_meia():
    cam2(); 
    for i in range(12): cyl(.25,0,.62+i*.1,.36,.105,mat('#e5383b' if i%2 else '#fff7ec',.8),bevel=.03)
    ball(.18,0,.5,.4,mat('#e5383b',.8)); 
    for i in range(6): cyl(.0-i*.13,0,.4,.36-.012*i,.135,mat('#fff7ec' if i%2 else '#e5383b',.8),(0,math.pi/2,0),.03)
    ball(-.72,0,.4,.32,mat('#e5383b',.8),(1,.95,.95))
def i_sabao():
    cam2(); box(0,0,.62,1.7,.95,.62,mat('#ff9ccf',.25,sss=.35,coat=.6),.22,(0,.1,.3)); 
    for x,y,z,r in((-.75,-.5,1.05,.24),(.7,-.5,.95,.3),(.35,-.4,1.35,.2),(-.3,-.5,1.3,.14),(.95,-.4,1.45,.12),(-.9,-.45,.5,.15)): ball(x,y,z,r,mat('#eaf6ff',.05,sss=.6,coat=1))
def i_banana():
    cam2(); m=mat('#ffd42e',.35,sss=.2,c2='#ffcb1c',scale=2)
    for k in(-1,0,1): tube([(-.95,.12*k,.95+.1*k),(-.62,.18*k,.5),(0,.24*k-.1,.32+.1*k),(.6,.18*k,.6),(.85,.05*k,1.25)],.24-.02*abs(k),m)
    cyl(.87,0,1.45,.11,.35,mat('#8a6a1c',.6),(0,.15,0))
def toalha():
    import types; src=open('/home/user/blender/cozinha.py').read(); fn=src[src.index('def xadrez'):src.index('X=xadrez()')]; g=globals(); exec(fn,g); s=reset(1900,560,48); X=g['xadrez'](); cam((0,-6.2*3,4.3*3),(0,-.4,0),50,14.5); nx,ny=260,60; v=[];f=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=-9+18*i/nx; t=j/ny*4.1; top=2.55
            if t<top: y,z=1.2-t,0
            else: y,z=1.2-top-.05-.09*math.sin(x*3.1)*(t-top)/1.5-.03*math.sin(x*7.3),-(t-top)
            if t>4.05: z-=.0
            if j==ny: z+=.12*math.sin(x*1.55)
            v.append((x,y,z)); uv.append((i/nx*18*.42,t*.42))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; f.append((a,a+nx+1,a+nx+2,a+1))
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); l=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: l.data[li].uv=uv[me.loops[li].vertex_index]
    o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); fin(o,X)
    box(0,-1.25,-2,20,.1,4,wood('#a8672f','#7a4319',1.8,0),.02)
    area((-5,-5,8),(0,0,0),6,620); area((6,-3,5),(0,0,0),5,260,'#ffd9b0')
for n in names:
    M.clear(); globals()[n](); render(f'/home/user/blender/out/{n}.png')
