# Czech recordings: the source of hlas-cs.json. Supertonic 3, voice F2. Arguments: model_folder voice cs-texty.json part parts out.pkl
# Each text is tried in several variants and kept only if Whisper writes it back correctly. The .pkl parts are then encoded to MP3.
import json,re,sys,pickle,numpy as np
from supertonic import TTS
from faster_whisper import WhisperModel
v=TTS(model_dir=sys.argv[1],auto_download=False,intra_op_num_threads=1,inter_op_num_threads=1);st=v.get_voice_style(sys.argv[2]);sr=v.sample_rate
T=json.load(open(sys.argv[3]));i,k=int(sys.argv[4]),int(sys.argv[5]);m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=1)
J='nula jedna dva tři čtyři pět šest sedm osm devět deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct'.split();D=['','','dvacet','třicet','čtyřicet','padesát','šedesát']
num=lambda n:J[n] if n<20 else D[n//10]+(' '+J[n%10] if n%10 else '')
words=lambda t:re.sub(r'\d+',lambda x:num(int(x[0])),t.replace('2 děti','dvě děti'))
def n(t):
    t=re.sub(r'[^\w]+',' ',words(t).lower()).strip()
    if ' ' in t:return t.replace('wagon','vagon').replace('korún','korun').replace('bonbón','bonbon').replace('bombon','bonbon').replace('peter ','petr ')
    t=t.replace('y','i').replace('ý','í').replace('ů','ú')
    for a,b in [('ch','h'),('d','t'),('b','p'),('v','f'),('z','s'),('ž','š')]:
        if t.endswith(a):t=t[:-len(a)]+b
    return t
def hear(x):
    a=np.interp(np.arange(0,len(x),sr/16000),np.arange(len(x)),x).astype(np.float32);a=np.concatenate([np.zeros(3000,np.float32),a,np.zeros(5000,np.float32)])
    g,_=m.transcribe(a,language='cs',temperature=0,beam_size=1,without_timestamps=True);g=list(g);return n(' '.join(y.text for y in g)),(g[0].avg_logprob if g else -9)
R={};bad=[]
for t in (T['u']+T['w'])[i::k]:
    best=None
    for tail,sp in ([('',.92),('',.85),('',1.0)] if ' ' in t else [('.',.92),('!',.88),('.',.8),(',',1.0),('?',.85)]):
        w,_=v.synthesize(words(t).replace('korun','korún')+tail,voice_style=st,lang='cs',speed=sp,total_steps=10);x=np.asarray(w).squeeze();h,l=hear(x);ok=h==n(t)
        if best is None or ok*10+l>best[0]:best=(ok*10+l,ok,h,x,sr)
        if ok:break
    R[t]=best;print(len(R),t if not ok else '',h if not ok else '',flush=True)
pickle.dump(R,open(sys.argv[6],'wb'));print('hotovo')
