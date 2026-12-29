param([string]$Graphics='host',[int]$Port=5572)
$ErrorActionPreference='Stop'
$Base=[System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\build\avd'))
$env:ANDROID_AVD_HOME=$Base
$PathAvd=Join-Path $Base 'SnowPixel.avd'
$AndroidSdk=$env:ANDROID_HOME
[void](New-Item -ItemType Directory -Path $PathAvd -Force)
@"
avd.ini.encoding=UTF-8
path=$PathAvd
target=android-35
"@ | Set-Content -Encoding ascii -LiteralPath (Join-Path $Base 'SnowPixel.ini')
@'
AvdId=SnowPixel
PlayStore.enabled=no
abi.type=x86_64
avd.ini.displayname=Snow Rush QA
avd.ini.encoding=UTF-8
disk.dataPartition.size=3G
fastboot.forceColdBoot=yes
hw.accelerometer=no
hw.audioInput=no
hw.battery=yes
hw.camera.back=none
hw.camera.front=none
hw.cpu.arch=x86_64
hw.cpu.ncore=2
hw.gpu.enabled=yes
hw.gpu.mode=auto
hw.initialOrientation=portrait
hw.keyboard=yes
hw.lcd.density=215
hw.lcd.depth=32
hw.lcd.height=1170
hw.lcd.width=540
hw.mainKeys=no
hw.ramSize=2048
hw.sdCard=no
image.sysdir.1=system-images\android-35\google_apis\x86_64\
runtime.network.latency=none
runtime.network.speed=full
showDeviceFrame=no
tag.display=Google APIs
tag.id=google_apis
vm.heapSize=262
'@ | Set-Content -LiteralPath (Join-Path $PathAvd 'config.ini') -Encoding ascii
$p=Start-Process -WindowStyle Hidden -FilePath (Join-Path $AndroidSdk 'emulator\emulator.exe') -ArgumentList @('-avd','SnowPixel','-no-snapshot','-no-window','-no-boot-anim','-no-audio','-gpu',$Graphics,'-port',$Port,'-memory','2048','-cores','2','-no-metrics','-no-snapshot-save') -RedirectStandardError (Join-Path $Base 'errors.log') -RedirectStandardOutput (Join-Path $Base 'boot.log') -PassThru
$p | Select-Object Id,Name
