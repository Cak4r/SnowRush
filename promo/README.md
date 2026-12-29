# 雪线狂飙 · 30 秒横屏宣传片

这是主宣传片的可编辑镜头工程。画面由游戏 3D 引擎和 Canvas 文字动画逐帧合成。人物造型和赛道资源取自交付的游戏，广告中重新编排了跟拍、回望、腾空和角色展示的动作。宣传片不是连续实机纪录。电脑和手机展示段使用本次构建的游戏截图。没有用其他游戏的录像。

## 文件和时间线

| 文件 | 可修改内容 |
|---|---|
| promo/index.html | 浏览器实时预览。解压整个工程后打开，点击右下角播放。实时预览的流畅度取决于设备 |
| promo/edit.js | 分镜、文案、角色、镜头切点和时间曲线。以秒为时间单位，输出 60 帧每秒 |
| promo/cinema.js | 3D 镜头、光照、雪浪、雪板轨迹、雪道机关与动作 |
| promo/draw.js | 文字造型、雪粉、斜切、速度线、星形与品牌图形 |
| promo/decisions.json | 逐段画面和留字时间，帧号从 0 开始 |
| promo/render.py | 使用 Cinetic Studio 的 stage.render 逐帧输出 H.264，带分段缓存 |
| promo/mix.py | 原始混音的效果切点、声像与响度参数 |
| promo/mix.m4a | 与成片完全相同的最终立体声混音。无须单独取得音频源文件即可换画面再输出 |
| web/ | 用到的引擎、绘图、角色和场景模块。游戏模型授权详见根目录 CREDITS.md |

## 重建

在解压后的工程根目录运行。需要 Cinetic Studio 3.1、Python 3.12、NumPy、OpenCV、Playwright、Chrome、FFmpeg 和 ffprobe。默认读取当前用户目录的 .codex/skills/cinetic-studio/scripts。可通过 CINETIC_SCRIPTS 指定其他安装位置。中文字体优先使用微软雅黑，亦可用 Noto Sans SC。

~~~powershell
$env:Path = "$env:LOCALAPPDATA\Programs\Cinetic\venv\Scripts;$env:Path"
python -B -X utf8 promo/render.py --width 1920 --fps 60 --cache --movie build/promo/Rebuild.mp4
ffmpeg -hide_banner -n -i build/promo/Rebuild.mp4 -i promo/mix.m4a -map 0:v -map 1:a -c copy -movflags +faststart -t 30 SnowRush-30s.mp4
~~~

如需对单帧微调，用 python -B -X utf8 promo/render.py --width 960 --frames 35 650 854 1656 导出检查。缓存和成片放在 build/promo 内。改版建议用新的输出文件名，避免覆盖上一次版本。

## 声音

本次通过 OpenAI Sound 为这段宣传片生成了原创器乐与滑雪音效，未使用现有游戏的音乐。定稿选用了轻快的合成器、马林巴和碎拍编曲。落地、雪板摩擦和滑过镜头的声音另作切点与左右声像处理。最终使用 Cinetic Studio 进行混音和双遍响度归一化。工程提供最终混音，未把试听备选、音频续作数据、原始第三方模型或签名材料放入压缩包。

若在原制作目录中重混，可以使用 build/promo 中的 spark.wav 与 fx.wav，或把自己的 48 kHz 双声道 WAV 置于 promo/audio 下对应名称。执行 python -B -X utf8 promo/mix.py finish build/promo/Rebuild.mp4 build/promo/NewMix.mp4 spark。替换音频后需按新音源重设切点。
