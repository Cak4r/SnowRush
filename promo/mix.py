"""Snow Rush film mix. All cues reference the original Sound takes, native 48 kHz stereo."""
import os,sys,subprocess,json
from pathlib import Path
root=Path(__file__).resolve().parents[1];os.chdir(root)
sys.path.insert(0,str(Path(os.getenv('CINETIC_SCRIPTS',str(Path.home()/'.codex/skills/cinetic-studio/scripts')))))
import stage as st,numpy as np
from scipy.io import wavfile
work=Path('build/promo')
def fxfile(name):
    a=Path('promo/audio')/(name+'.wav');return a if a.exists() else work/(name+'.wav')
FX=str(fxfile('fx'))
def mixcue(f,hit,start,dur,db,what,pan=0,speed=1,back=False,path=()):
    c=st.Cue(FX,f,hit,start,dur,db,what,pan,speed,back,tail=min(.069,dur/6))
    return c.follow(path,1920) if path else c
def cues():
    return [
      mixcue(16,734,.42,1.014,-13,'Edge cuts across snow',speed=1.18,path=[(0,1670),(37,1026)]),
      mixcue(42,10929,10.878,2.222,-12,'Avalanche appears',speed=.819),
      mixcue(125,1447,1.346,.691,-17,'Powder over lens',speed=1.33,back=True,path=[(108,1558),(134,256)]),
      mixcue(222,2637,2.503,.665,-10,'Penguin touchdown',.194,1.064),
      mixcue(303,7350,6.907,.843,-13,'Token pass',speed=1.44,path=[(295,1662),(315,616)]),
      mixcue(361,8432,8.195,.511,-19,'Choice tick',.21,1.32),
      mixcue(492,2637,2.566,.426,-16,'Yeti',.14,.73),
      mixcue(582,1447,1.28,.644,-16,'Camera push',-.18,1.37,True),
      mixcue(649,734,.443,.751,-17.6,'Ski POV',speed=1.17,path=[(637,1407),(663,343)]),
      mixcue(753,2637,2.55,.773,-13,'Take-off',.17,1.04),
      mixcue(833,1447,1.367,.755,-22,'Air turn',speed=.74,back=True,path=[(781,1745),(847,1219)]),
      mixcue(942,10929,10.825,1.695,-10,'First contact',speed=1.206),
      mixcue(947,2637,2.557,.674,-11,'Powder burst',.076,1.263),
      mixcue(993,734,.472,1.211,-18,'Snow carving',speed=1.36,path=[(970,1409),(1021,686)]),
      mixcue(1121,734,.471,.725,-16,'Sunset cut',speed=1.46,back=True,path=[(1107,1565),(1132,677)]),
      mixcue(1212,734,.433,.569,-14,'Northern lights',speed=1.395,path=[(1203,356),(1222,1551)]),
      mixcue(1302,2637,2.518,.627,-15,'Skis to displays',-.158,.884),
      mixcue(1476,734,.472,.668,-14,'Token arrives',.121,1.12,True),
      mixcue(1538,10929,10.841,1.453,-14,'Brand hit',0,1.423),
      mixcue(1664,2637,2.579,.579,-17,'Logo lock',0,1.04)]
def soundtrack(name,fps=60):
    return st.mix_audio(30,fps,(str(fxfile(name)),0),cues(),[(42,.115,.425,1.6),(942,.095,.297,1.84),(1538,.119,.273,1.17)],.328)
if __name__=='__main__':
    if sys.argv[1]=='compare':
        for name in ('powder','spark'):
            bed=soundtrack(name)
            outfile=work/(name+'-mix.wav')
            wavfile.write(str(outfile),48000,np.clip(bed*.676,-1,1).astype('f'))
        print(st.audition([(str(work/(n+'-mix.wav')),10.05) for n in ('powder','spark')],str(work/'choices.wav'),seconds=8))
        for c in cues():print(c.frame,c.action,round(c.contact()['peak_ms'],1))
    elif sys.argv[1]=='finish':
        file=sys.argv[2];out=sys.argv[3];name=sys.argv[4]
        print(st.finish(file,out,30,60,bed=(str(fxfile(name)),0),cues=cues(),ducks=[(42,.115,.425,1.6),(942,.095,.297,1.84),(1538,.119,.273,1.17)],fade=.328,lufs=-14.55,max_peak=-1.15,log=work/(Path(out).stem+'-cues.json')))
