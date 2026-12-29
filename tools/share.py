"""Create the optional Windows Wi-Fi launcher. Its only payload is the offline game."""
import os,sys,subprocess
from pathlib import Path
import qrcode
from qrcode.util import MODE_8BIT_BYTE, QRData
root=Path(__file__).resolve().parents[1]
os.chdir(root)
def qrbytes(url):
    # A fixed-length URL in byte mode, version 3-L, mask 2. With a fixed layout,
    # toggling each input bit toggles a fixed set of printed modules.
    qr=qrcode.QRCode(version=3,error_correction=qrcode.constants.ERROR_CORRECT_L,mask_pattern=2,border=4)
    qr.add_data(QRData(url,mode=MODE_8BIT_BYTE),optimize=0);qr.make(fit=False)
    grid=qr.get_matrix();assert len(grid)==37
    return bytes(int(v) for row in grid for v in row)
def tables(path):
    base=qrbytes(bytes(44))
    with path.open('wb') as f:
        f.write(base)
        for i in range(44):
            for j in range(7):
                arr=bytearray(44);arr[i]=1<<j
                a=qrbytes(bytes(arr))
                assert len(a)==len(base)
                for k,(x,y) in enumerate(zip(base,a)):
                    if x!=y:f.write(k.to_bytes(2,'little'))
                f.write(b'\xff\xff')
q=Path('build/phone-layout.bin')
if not q.exists():tables(q)
compiler=Path(os.environ.get('SystemRoot',r'C:\Windows'))/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
compiler_args=['/nologo','/optimize+','/target:winexe','/codepage:65001','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/out:release/SnowRush-Phone.exe','/res:build/phone-layout.bin,qrs','/res:release/SnowRush.html,game','/res:web/icon192.png,cover']
cmd=[arg[0]+arg[1:].replace('/','\\') for arg in compiler_args]
subprocess.run([str(compiler),*cmd,str(root/'tools/Phone.cs')],check=True)
print('Built SnowRush-Phone.exe',Path('release/SnowRush-Phone.exe').stat().st_size)
