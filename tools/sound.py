# Звуците на играта. Основа: истински записи от Kenney „RPG Audio“ и „Impact Sounds“ (CC0, kenney.nl).
# Върху тях се наслагват звън на стомана, тетива, рог, тъпан, тамбура и кавал, направени тук.
# Пускане: python3 tools/sound.py <папка с .ogg файловете>
import subprocess,sys,json,base64,numpy as np
from scipy import signal as sg
SR=44100;SRC=sys.argv[1].rstrip('/')+'/';R=np.random.default_rng(11)
def load(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',SRC+n+'.ogg','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=np.frombuffer(r,np.float32).astype(float);pk=abs(a).max();i=max(0,np.argmax(abs(a)>pk*.08)-60);e=np.where(abs(a)>pk*.004)[0][-1];return a[i:e+1]/pk
C={}
def S(n,p=1.,g=1.,cut=None):
    if n not in C:C[n]=load(n)
    a=C[n]
    if p!=1:a=np.interp(np.arange(0,len(a)-1,p),np.arange(len(a)),a)
    if cut:m=int(cut*SR);a=a[:m].copy();k=min(len(a),int(.02*SR));a[-k:]*=np.linspace(1,0,k)
    return a*g
def filt(a,lo=None,hi=None,o=2):
    if lo:a=sg.sosfilt(sg.butter(o,lo,'high',fs=SR,output='sos'),a)
    if hi:a=sg.sosfilt(sg.butter(o,min(hi,SR/2-100),'low',fs=SR,output='sos'),a)
    return a
def mix(*L,T=None):
    n=max(int(t*SR)+len(a) for t,a in L);o=np.zeros(max(n,int((T or 0)*SR)))
    for t,a in L:i=int(t*SR);o[i:i+len(a)]+=a
    return o
def env(n,a,d,p=1):t=np.arange(int(n*SR))/SR;return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)**p
def noise(T):return R.normal(0,.35,int(T*SR))
def ring(f0,T=.7,d=.22,n=6,b=1.): # звън на острие: нехармонични тонове, двойки с леко разминаване
    t=np.arange(int(T*SR))/SR;o=np.zeros(len(t))
    for i,r in enumerate([1,2.756,5.404,8.933,13.34,18.6][:n]):
        f=f0*r*R.uniform(.985,1.015)
        if f>16000:break
        for q in(0,1):o+=np.sin(2*np.pi*(f+q*R.uniform(2,7))*t+R.uniform(0,6))*np.exp(-t/(d/(1+.55*i)))*(b**i)/(1+.35*i)
    return o/6*np.minimum(1,t/.0015)
def verb(T=.9,d=.22,lo=250,hi=5200,seed=3):
    r=np.random.default_rng(seed);t=np.arange(int(T*SR))/SR;a=r.normal(0,1,len(t))*np.exp(-t/d);a[:int(.008*SR)]=0
    a=filt(a,lo,hi);return a/np.sqrt((a**2).sum())
IR=verb();IRL=verb(2.6,.75,160,3800,5)
def wet(a,w,ir=IR):return mix((0,a),(0,sg.fftconvolve(a,ir)*w))
def drum(f=64,T=1.1,slap=.5,seed=0):
    t=np.arange(int(T*SR))/SR;ph=2*np.pi*np.cumsum(f*(1+.55*np.exp(-t/.03)))/SR;o=np.zeros(len(t))
    for r,g,d in((1,1,.30),(1.593,.45,.16),(2.136,.3,.11),(2.653,.2,.08),(3.5,.12,.05)):o+=g*np.sin(ph*r+R.uniform(0,.5))*np.exp(-t/d)
    return np.tanh(1.25*(o+slap*filt(noise(T),700,5000)*np.exp(-t/.012)))
def rim(p=1.):return filt(mix((0,S('impactWood_light_000',1.5*p,.6)),(0,filt(noise(.05),1800,7000)*env(.05,.0005,.008))),300)
def horn(notes,g=1.): # рог: няколко гласа, които се отварят и леко трептят
    T=sum(n[1] for n in notes)+.5;t=np.arange(int(T*SR))/SR;out=np.zeros(len(t))
    for v,det in enumerate((-.004,.0,.005)):
        f=np.zeros(len(t));a=np.zeros(len(t));x=.03*v
        for fr,du in notes:
            i,j=int(x*SR),min(len(t),int((x+du)*SR));tt=np.arange(j-i)/SR;f[i:j]=fr*(1+det)*(1-.055*np.exp(-tt/.05));a[i:j]=np.minimum(1,tt/.09)*np.minimum(1,(du-tt).clip(0)/.16)*(.82+.18*np.sin(np.pi*tt/du));x+=du
        f[f==0]=notes[-1][0];f*=1+.0035*np.sin(2*np.pi*5.1*t+v);ph=2*np.pi*np.cumsum(f)/SR
        for h in range(1,15):out+=np.sin(h*ph+h*v)*a**(1+.32*h)/h**.78*np.exp(-((h*f-520)/900)**2*.35)
        out+=filt(noise(T),300,1800)*a*.05
    return wet(np.tanh(out*.55)*g,.55,IRL)
def pluck(f,T=2.2,g=1.,br=.5,pos=.14): # тамбура: Карплус-Стронг, перце близо до магаренцето
    n=int(T*SR);out=np.zeros(n)
    for det in(1,1.0022):
        P=SR/(f*det);N=int(P-.5);ex=R.uniform(-1,1,N);ex=sg.lfilter([1-br,br],[1],ex);k=max(1,int(N*pos));ex=ex-np.roll(ex,k);x=np.zeros(n);x[:N]=ex
        fr=P-.5-N;c=(1-fr)/(1+fr);rho=.5*(.9985-.00002*f*.02)**1;rho=.4988-.0000012*f
        # y[i]=x[i]+rho*(ap[i-N]+ap[i-N-1]), ap = дробно закъснение
        b=np.zeros(N+3);a=np.zeros(N+3);b[0]=1;b[1]=c;a[0]=1;a[1]=c;a[N]-=rho*c;a[N+1]-=rho*(1+c);a[N+2]-=rho;out+=sg.lfilter(b,a,x)
    t=np.arange(n)/SR;out*=np.minimum(1,(T-t)/.08)
    body=out*.6+.55*sg.sosfilt(sg.butter(2,[190,330],'band',fs=SR,output='sos'),out)+.35*sg.sosfilt(sg.butter(2,[480,820],'band',fs=SR,output='sos'),out);return filt(body,70)*g*.5
def kaval(ev,T): # дъх, плавно преливане между тоновете, вибрато, което идва след началото
    n=int(T*SR);t=np.arange(n)/SR;f=np.zeros(n);a=np.zeros(n);vb=np.zeros(n);last=0
    for x,du,fr in ev:
        i,j=int(x*SR),min(n,int((x+du)*SR));tt=np.arange(j-i)/SR;st=last if last and abs(last/fr-1)<.4 else fr*.97;f[i:j]=fr+(st-fr)*np.exp(-tt/.022);a[i:j]=np.minimum(1,tt/.05+.35)*(.85+.15*np.sin(np.pi*tt/du))*np.minimum(1,(du-tt).clip(0)/.05+.25);vb[i:j]=np.clip((tt-.22)/.3,0,1);last=fr
    on=np.convolve(a>0,np.ones(1),'same')>0;f[f==0]=440;a=filt(np.r_[a,np.zeros(2000)],None,16)[:n].clip(0);f*=1+.007*vb*np.sin(2*np.pi*5.3*t);ph=2*np.pi*np.cumsum(f)/SR
    br=noise(T);br=sg.sosfilt(sg.butter(1,[700,3800],'band',fs=SR,output='sos'),br);o=np.sin(ph)+.32*np.sin(2*ph+.4)+.16*np.sin(3*ph)+.05*np.sin(4*ph)+br*.33*(1+.5*np.sin(ph));return o*a*.4
def nz(a,p):a=a-a.mean();return a/abs(a).max()*p
def pick(n,k,w=3):return f'{n}_{k%5:0{w}d}'
B={}
def add(name,a,p=.8,rv=.12):
    a=np.asarray(a,float);a=filt(a,55);a=a/abs(a).max();a=np.tanh(1.7*(a+.55*filt(a,900)));a=wet(a,rv) if rv else a;a=nz(a,p);e=np.where(abs(a)>p*.006)[0][-1];a=a[:e+1];k=min(len(a),int(.03*SR));a[-k:]*=np.linspace(1,0,k)**2;B.setdefault(name,[]).append(a)
for i in range(6): # меч в броня и меч в меч
    f=[830,1010,1190,905,1120,760][i];add('hit',mix((0,S(pick('impactMetal_light',i),R.uniform(.95,1.2),.8)),(0,filt(S(pick('impactPlate_medium',i),1.35,.5),160)),(.004,filt(S('knifeSlice' if i%2 else 'knifeSlice2',R.uniform(1.1,1.4),.28),1800)),(.002,ring(f,.75,.17,6,.86)*.62)),.8,.16)
for i in range(4):add('block',mix((0,S(pick('impactWood_heavy',i),1.1,.9)),(0,S(pick('impactMetal_medium',i),1.,.7)),(.003,S('metalPot%d'%(i%3+1),1.3,.2,.3)),(0,ring(520+i*70,.5,.1,5,.8)*.35)),.85,.16)
for i in range(4):add('bash',mix((0,S(pick('impactPlank_medium',i),.8,.9)),(0,S(pick('impactMining',i),.9,.7)),(.03,S(pick('impactGeneric_light',i),.7,.4)),(.07,S(pick('impactGeneric_light',i+1),.9,.22))),.85,.12)
for i in range(4):
    T=.26;t=np.arange(int(T*SR))/SR;c=900+1500*np.sin(np.pi*t/T)**2;x=noise(T);o=np.zeros(len(t))
    for q in(.7,1,1.4):
        z=np.exp(-1j*2*np.pi*np.cumsum(c*q)/SR);b=sg.sosfilt(sg.butter(2,260,fs=SR,output='sos'),(x*z).real)+1j*sg.sosfilt(sg.butter(2,260,fs=SR,output='sos'),(x*z).imag);o+=(b*np.conj(z)).real
    add('swing',o*np.sin(np.pi*(t/T)**(.7+.1*i))**2.2,.5,.05)
for i in range(4): # лък: изскърцване, тетива, свистене
    f=128+i*9;T=.32;t=np.arange(int(T*SR))/SR;tw=sum(np.sin(2*np.pi*f*h*t*(1+.02*np.exp(-t/.02)))*np.exp(-t*(16+7*h))/h for h in range(1,12));wh=filt(noise(.3),1400,5200)*env(.3,.03,.06)
    add('bow',mix((0,tw*.7),(0,filt(S(pick('impactWood_light',i),.9,.35),200)),(.012,wh*.55),(0,S('dropLeather',1.6,.2,.08))),.62,.1)
for i in range(4):add('arrow',mix((0,S('chop',.95+.08*i,.7)),(0,S(pick('impactPunch_medium',i),1.25,.6)),(.004,filt(noise(.05),1500,6000)*env(.05,.001,.012)*.4)),.65,.08)
for i in range(3):add('miss',mix((0,S(pick('impactSoft_medium',i),1.15,.8)),(0,S(pick('footstep_snow',i),1.2,.35)),(.01,sum(np.sin(2*np.pi*(150+i*20)*h*np.arange(6000)/SR)*np.exp(-np.arange(6000)/SR*30)/h for h in(1,2,3))*.18)),.5,.06)
for i in range(5):add('die',mix((0,S(pick('impactPunch_heavy',i),.95,.6)),(.42,S(pick('impactSoft_heavy',i),.85,.95)),(.2,S('clothBelt' if i%2 else 'clothBelt2',.9,.35,.3)),(.43,S(pick('impactPlate_heavy',i),.95,.45)),(.49,S(pick('impactMetal_light',i),.8,.28)),(.6,S(pick('impactMetal_medium',i+1),.9,.18))),.8,.12)
for i in range(6):add('hoof',mix((0,S(pick('impactSoft_medium',i),1.,.8)),(0,S(pick('footstep_snow',i),.85,.55)),(0,filt(S('footstep0%d'%(1+i),.8,.5),120))),.7,.05)
for i in range(6):add('step',mix((0,filt(S('footstep0%d'%(3+i),1.05,.7),90)),(0,filt(S(pick('footstep_snow',i),1.15,.5),250)),(.01,S('clothBelt',1.5,.07,.1))),.5,.04)
for i in range(5):add('chop',mix((0,S('chop',.8+.07*i,1.)),(0,S(pick('impactWood_heavy',i),1.05,.7)),(.02,filt(noise(.12),1200,5000)*env(.12,.002,.03)*.16)),.8,.2)
for i in range(5):add('pick',mix((0,S(pick('impactMining',i),1.15,.8)),(0,S(pick('impactMetal_light',i),1.35,.4)),(0,ring(1650+130*i,.35,.07,4,.8)*.4),(.06,S(pick('impactGeneric_light',i),1.3,.18)),(.12,S(pick('impactGeneric_light',i+2),1.6,.1))),.75,.2)
for i in range(4):add('build',mix((0,S(pick('impactPlank_medium',i),1.25,.8)),(0,S(pick('impactWood_medium',i),1.2,.6)),(0,S(pick('impactMetal_medium',i),1.5,.25))),.7,.16)
for i in range(3):add('anvil',mix((0,S(pick('impactMetal_medium',i),1.2,.7)),(0,ring(1180+60*i,1.,.3,6,.8)*.8),(.21,ring(1190+60*i,.6,.18,5,.8)*.22)),.6,.2)
for i in range(2): # дърво пада: скърцане, шум на клони, удар в земята
    lv=np.zeros(int(1.5*SR));lv[int(.35*SR):]=(filt(noise(1.5),1500,7000)*env(1.5,.45,.22))[:len(lv)-int(.35*SR)]
    add('fell',mix((0,S('creak1',.75+.1*i,.8)),(.3,S('creak2',.7+.1*i,.7)),(.2,lv*.8),(.92,S(pick('impactSoft_heavy',i),.7,1.)),(.93,S(pick('impactPlank_medium',i),.6,.7)),(1.02,S(pick('impactWood_medium',i),.8,.3))),.75,.16)
for i in range(2): # срутване
    L=[(0,S('impactMining_00%d'%i,.55,1.)),(.05,S('doorClose_3',.6,.5))];rb=filt(noise(2.4),30,170)*env(2.4,.12,.6)*2.2
    for k in range(34):L.append((.08+1.5*R.random()**1.5,S(pick(['impactMining','impactPlank_medium','impactGeneric_light','impactSoft_heavy'][k%4],k),R.uniform(.55,1.2),R.uniform(.15,.6)*(1-k/60))))
    add('ruin',mix((0,rb),*L,(.1,filt(noise(2.2),400,2600)*env(2.2,.3,.45)*.28)),.95,.25)
for i in range(2):add('unit',mix((0,S('drawKnife%d'%(3-i),.85,1.6)),(.02,filt(S('knifeSlice2',.75+.1*i,.5),900)),(.12,ring(1500+200*i,.7,.2,5,.75)*.22)),.5,.16)
add('work',mix((0,S('cloth1',1.1,.6)),(.12,S('handleSmallLeather2',1,.9)),(.2,S('impactWood_medium_001',1.2,.35))),.4,.08)
for i in range(2):add('tap',mix((0,S(pick('impactWood_light',i*2),1.35,.7)),(0,S('click2',1.1,.3))),.34,.04)
add('no',mix((0,S('impactWood_medium_002',.75,.8)),(.11,S('impactWood_medium_001',.65,.7))),.45,.08)
add('loot',mix((0,S('handleCoins',1.,.9)),(.12,S('handleCoins2',1.05,.8)),(.05,ring(2100,.8,.2,4,.7)*.15)),.6,.12)
add('done',mix((0,S('impactPlank_medium_003',1.1,.8)),(.13,S('impactPlank_medium_001',1.2,.8)),(.27,S('doorClose_4',1.05,.6)),(.36,pluck(293.7,1.6,.6)),(.42,pluck(440,1.5,.55)),(.48,pluck(587.3,1.5,.5))),.6,.2)
add('horn',horn([(146.8,.32),(220,1.15)]),.8,0);add('wave',horn([(110,.55),(110,.22),(164.8,1.05)]),.8,0)
add('age',mix((0,drum(60)*.9),(.0,horn([(146.8,.3),(196,.3),(220,.3),(293.7,1.3)])*.8),(.9,drum(56)),(.9,S('impactBell_heavy_002',.8,.35))),.85,.2)
add('streak',mix((0,drum(70,.8)*.8),(.16,drum(70,.8)),(.16,horn([(220,.5)])*.7)),.7,.12)
add('rain',mix(*[(k*.045+R.random()*.03,B['bow'][k%4]*R.uniform(.3,.8)) for k in range(16)],(.2,filt(noise(1.),900,3600)*env(1.,.3,.2)*.5)),.8,.1)
add('fire',mix((0,filt(noise(1.),120,900)*env(1.,.05,.25)*1.6),*[(R.random()*.6,filt(noise(.02),1500,7000)*env(.02,.0005,.004)*R.uniform(.3,1)) for _ in range(26)]),.55,.1)
add('crit',mix((0,B['hit'][1]),(0,S('impactPunch_heavy_002',.8,.8))),.9,.12)
E8=.28;BAR=7*E8;N=lambda s:{'A3':220,'Bb3':233.08,'C4':261.63,'C#4':277.18,'D4':293.66,'E4':329.63,'Eb4':311.13,'F4':349.23,'F#4':369.99,'G4':392,'A4':440,'Bb4':466.16,'B4':493.88,'C5':523.25,'D5':587.33,'E5':659.26,'F5':698.46,'D3':146.83,'A2':110,'C3':130.81,'G2':98,'F3':174.61,'G3':196,'E3':164.81,'D2':73.42,'Bb2':116.54}[s]
A1=[[('D4',2),('E4',1),('F4',1),('E4',3)],[('D4',2),('C4',2),('D4',3)],[('A3',2),('C4',2),('D4',1),('E4',1),('C4',1)],[('D4',7)]]
A2=[[('F4',2),('G4',1),('A4',1),('G4',3)],[('F4',2),('E4',2),('F4',1),('E4',1),('D4',1)],[('C4',2),('D4',2),('E4',1),('F4',1),('E4',1)],[('D4',7)]]
BB=[[('A4',4),('Bb4',1),('A4',1),('G4',1)],[('F#4',2),('G4',2),('A4',3)],[('G4',2),('F#4',1),('Eb4',1),('D4',3)],[('Eb4',2),('F#4',2),('D4',3)]]
form=[(A1,'t','D'),(A2,'t','D'),(A1,'k','D'),(A2,'k','D'),(BB,'k','H'),(A2,'tk','D')]
def music():
    bars=24;L=bars*BAR;n=int((L+3)*SR);l=np.zeros(n);r=np.zeros(n)
    def put(t,a,p=0.):
        i=int(max(0,t)*SR);a=a[:n-i];l[i:i+len(a)]+=a*np.sqrt(.5*(1-p));r[i:i+len(a)]+=a*np.sqrt(.5*(1+p))
    kv=[];b=0
    ch={'D':[('D3','A3','D4'),('C3','G3','C4'),('A2','E3','C4'),('D3','A3','D4')],'H':[('D3','A3','D4'),('D3','A3','F#4'),('G2','Bb3','D4'),('D3','A3','D4')]}
    for ph,who,hm in form:
        for bi,bar in enumerate(ph):
            t0=b*BAR;x=0;c=ch[hm][bi]
            for nt,d in bar:
                h=R.normal(0,.007)
                if 't' in who:put(t0+x*E8+h,pluck(N(nt),1.9,R.uniform(.85,1.05),.45),-.22)
                if 'k' in who:kv.append((t0+x*E8+.01,d*E8*.97,N(nt)*2))
                x+=d
            for e,q,g in((0,0,.62),(2,1,.34),(3,2,.22),(4,1,.4),(5,2,.24),(6,2,.2)):
                if 't' in who and q==2 and e!=6:continue
                put(t0+e*E8+R.normal(0,.006),pluck(N(c[q])*(1 if q else 1),2.0,g*R.uniform(.85,1.1),.62,.2),.28)
            if b>=8:put(t0,drum(66,.9,.15)*.2);put(t0+4*E8,drum(74,.6,.2)*.11);
            if b>=8:put(t0+2*E8,rim()*.035,.3);put(t0+5*E8,rim(1.1)*.03,.3)
            b+=1
    k=filt(kaval(kv,L+1),200,6500);put(0,k*.30,.08)
    t=np.arange(int(L*SR))/SR;dr=sum(sg.sawtooth(2*np.pi*f*t*(1+.0008*np.sin(2*np.pi*.23*t+f)))*g for f,g in((73.42,.5),(73.6,.5),(110,.35),(110.3,.3)));dr=filt(dr,60,420)*(.5+.5*np.sin(2*np.pi*t/(8*BAR)-1.2)**2)*np.clip(np.minimum(t,L-t)/1.5,0,1);put(0,dr*.03)
    wl=sg.fftconvolve(l,verb(2.6,.7,180,4200,8))[:n];wr=sg.fftconvolve(r,verb(2.6,.7,180,4200,9))[:n];return np.stack([l+wl*.34,r+wr*.34]),L
def war():
    bars=12;L=bars*BAR;n=int((L+3)*SR);l=np.zeros(n);r=np.zeros(n)
    def put(t,a,p=0.):
        i=int(max(0,t)*SR);a=a[:n-i];l[i:i+len(a)]+=a*np.sqrt(.5*(1-p));r[i:i+len(a)]+=a*np.sqrt(.5*(1+p))
    for b in range(bars):
        t0=b*BAR
        for e,g in((0,1.),(2,.62),(4,.8),(5,.4),(6,.55)) if b%4<3 else((0,1.),(1,.4),(2,.7),(3,.5),(4,.85),(5,.7),(5.5,.5),(6,.8),(6.5,.6)):
            put(t0+e*E8+R.normal(0,.004),drum(54 if g>.7 else 63,1.2,.5)*g*.8,R.uniform(-.25,.25))
        for e in range(7):put(t0+e*E8+R.normal(0,.004),rim(R.uniform(.9,1.1))*(.16 if e in(0,2,4) else .08),.35)
        f=[73.42,73.42,87.31,65.41][b%4]
        for e in range(7): # ниски струни
            T=E8*.9;t=np.arange(int(T*SR))/SR;put(t0+e*E8,filt((sg.sawtooth(2*np.pi*f*t)+sg.sawtooth(2*np.pi*f*1.004*t)+.6*sg.sawtooth(2*np.pi*f*2.003*t)),50,520+260*(e in(0,2,4)))*np.minimum(1,t/.02)*np.exp(-t/.16)*.2,-.15)
    put(4*BAR,horn([(146.8,2*E8),(174.6,2*E8),(146.8,3*E8)])*.34);put(10*BAR,horn([(110,2*E8),(146.8,5*E8)])*.34)
    ir=verb(2.2,.55,120,3600,8);wl=sg.fftconvolve(l,ir)[:n];wr=sg.fftconvolve(r,verb(2.2,.55,120,3600,9))[:n];return np.stack([l+wl*.3,r+wr*.3]),L
def ambient():
    L=18.;n=int((L+2)*SR);t=np.arange(n)/SR;w=filt(noise(L+2),90,520,1)*(.55+.45*np.sin(2*np.pi*t/9+1)*np.sin(2*np.pi*t/6))+filt(noise(L+2),1500,5000,1)*.10*(.5+.5*np.sin(2*np.pi*t/4.5));w*=np.clip(np.minimum(t,L+2-t)/2,0,1);o=w*.5
    for _ in range(15): # птици
        x=R.uniform(.5,L-2.5);f=R.uniform(2600,4600);g=R.uniform(.05,.16)
        for k in range(R.integers(2,6)):
            T=R.uniform(.05,.12);tt=np.arange(int(T*SR))/SR;fr=f*(1+R.uniform(-.12,.25)*(tt/T)+.05*np.sin(2*np.pi*R.uniform(20,45)*tt));c=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*tt/T)**1.5*g;i=int(x*SR);o[i:i+len(c)]+=c;x+=T+R.uniform(.03,.11)
    for x in(6.2,14.1): # гарван в далечината
        for k in range(2+int(x>10)):
            T=.27;tt=np.arange(int(T*SR))/SR;f=560*(1+.12*np.sin(np.pi*tt/T));c=np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR)*(1+.9*np.sign(np.sin(2*np.pi*62*tt))))+noise(T)*.9;c=sg.sosfilt(sg.butter(2,[800,2400],'band',fs=SR,output='sos'),c)*np.sin(np.pi*tt/T)**.7;i=int((x+k*.42)*SR);o[i:i+len(c)]+=c*.07
    return np.stack([wet(o,.5,IRL)[:n]]),L
def lim(x,p,rms):
    x=x*(rms/np.sqrt((x**2).mean()));return np.tanh(x/p)*p
MARK=np.r_[np.zeros(1500),np.full(24,.95),np.full(24,-.95),np.zeros(4412)] # белег: по него играта намира точното начало след разкодиране
def enc(x,name,sr,br):
    x=np.atleast_2d(x);x=np.ascontiguousarray(np.concatenate([np.repeat(MARK[None],len(x),0),x],1).T,np.float32).tobytes()
    ch='2' if name=='mus' or name=='war' else '1'
    return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac',ch,'-i','-','-ar',str(sr),'-c:a','libmp3lame','-b:a',br,'-f','mp3','-'],input=x,capture_output=True,check=True).stdout
def b64(b):return base64.b64encode(b).decode()
pos=0;L=[];off={}
for k,v in B.items():
    off[k]=[]
    for a in v:off[k].append([round(pos/SR,4),round(len(a)/SR,3)]);L+=[a,np.zeros(2205)];pos+=len(a)+2205
fx=np.concatenate(L)
# победа и загуба с истинските инструменти
if __name__=='__main__':
    w=mix((0,drum(60)),(0,horn([(146.8,.28),(146.8,.28),(220,.28),(293.7,.7),(261.6,.28),(293.7,1.7)])),(1.12,drum(60)),(2.1,drum(54)),(2.3,drum(58)*.6),(2.5,drum(54)),(1.12,S('impactBell_heavy_001',.7,.25)),(2.1,S('impactBell_heavy_003',.6,.3)));s=mix((0,horn([(146.8,.9),(130.8,.9),(110,1.9)])*.8),(0,drum(50)*.8),(1.8,drum(46)*.9),(.1,pluck(146.8,2.5,.4)),(1.9,pluck(110,2.8,.4)))
    for k,a in(('win',w),('lose',s)):
        a=nz(a,.85);off[k]=[[round(pos/SR,4),round(len(a)/SR,3)]];fx=np.concatenate([fx,a,np.zeros(2205)]);pos+=len(a)+2205
    m,ml=music();q,ql=war();a,al=ambient();m=lim(m,.9,.105);q=lim(q,.92,.16);a=lim(a,.6,.05)
    F=enc(fx,'fx',44100,'80k');M=enc(m,'mus',32000,'72k');W=enc(q,'war',32000,'64k');A=enc(a,'amb',24000,'40k')
    open('js/snd-fx.js','w').write('window.SNDFX='+json.dumps({'o':off,'d':b64(F)},separators=(',',':'))+';\n')
    open('js/snd-mus.js','w').write('window.SNDMUS='+json.dumps({'mus':[round(ml,4),b64(M)],'war':[round(ql,4),b64(W)],'amb':[al,b64(A)]},separators=(',',':'))+';\n')
    print('ефекти',{k:len(v) for k,v in off.items()},round(len(fx)/SR,1),'сек',[len(x)//1024 for x in(F,M,W,A)],'KB')
    import os
    if len(sys.argv)>2:
        from scipy.io import wavfile
        for nme,x in(('fx',fx[None]),('mus',m),('war',q),('amb',a)):wavfile.write(sys.argv[2]+f'/{nme}.wav',SR,(x.T*32000).astype(np.int16))
