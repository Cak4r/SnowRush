import sys,numpy as np
from scipy.io import wavfile
from scipy.signal import find_peaks
for name in ['powder','spark']:
    sr,s=wavfile.read('build/promo/'+name+'.wav')
    a=s.astype('f').mean(axis=1)/32768
    rms=np.sqrt(np.mean(a.reshape(60,-1)**2,1))
    print(name,'half-second rms dB',np.rint(20*np.log10(rms+1e-7)).astype(int).tolist())
    frames=np.lib.stride_tricks.sliding_window_view(a,2048)[::240]
    spec=np.abs(np.fft.rfft(frames*np.hanning(2048)))
    sf=np.diff(np.log(1+.5*spec[:,:520]),axis=0).clip(min=0).mean(1)
    peaks,_=find_peaks(sf,distance=22,height=np.percentile(sf,91))
    hits=sorted(sorted(peaks,key=lambda i: -sf[i])[:48]);print('accents',[(int(i)+2)/200 for i in hits])
    low=np.mean(spec[:,:7],1)
    p,_=find_peaks(low,distance=51,height=np.percentile(low,78))
    print('kick',[(x+4).item()/200 for x in p[:45]])
