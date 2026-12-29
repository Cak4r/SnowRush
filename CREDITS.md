# 雪线狂飙 · 角色与技术署名

游戏里的「设置 → 角色来源与许可」也保留了作者、标题和来源地址。下表列出从作者正式下载入口取得的作品。模型按其原许可用于本游戏，原作权利归各自作者。

| 游戏造型 | 原作及作者 | 许可 | 游戏适配 |
|---|---|---|---|
| Stella | [Stella](https://sketchfab.com/3d-models/stella-cc905dc8465c45e1a16eeb20cd89a526) · oomuro | [Free Standard](https://sketchfab.com/licenses) | 用原骨架调整双腿、手臂，保留原贴图，转换高光遮罩、移除重复描边并添加雪板 |
| 小战士 | [Cute Little Warrior](https://sketchfab.com/3d-models/cute-little-warrior-950f2b31d1474dafa06cae54c3efd05f) · Sardar Shovon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 作者说明模型由 Meshy 生成。原 GLB 只有几何，移除展示座、简化网格，按本游戏画风重新着色 |
| 枫糖 | [Cute 3D Red Panda Cartoon Character](https://sketchfab.com/3d-models/cute-3d-red-panda-cartoon-character-b3a4c7a973564b3799c42f6d79ecfb56) · Mrxxx | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 简化网格，转换原色贴图 |
| 啾啾 | [Cute Chick](https://sketchfab.com/3d-models/cute-chick-623cc9c755b0417f920037866065efcb) · iclartworks | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 采用动画中的静态姿势，简化网格，转换材质 |
| 盼盼 | [Cute and Chibi Panda - Pan Pan](https://sketchfab.com/3d-models/cute-and-chibi-panda-pan-pan-45c51a82a85048cfb1940a8b961f1bbb) · Nezuko_Kawaii | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 合并小部件，统一面向和材质 |
| 绵绵 | [Chibi Cute Sheep](https://sketchfab.com/3d-models/chibi-cute-sheep-dab019b610134bcc92bdf5b2432ccdc7) · skijerec | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 转换贴图与姿态，适配雪板和坐骑 |
| 拿铁、莓莓 | [Cute Bunny](https://sketchfab.com/3d-models/cute-bunny-7d30845d69c4474ebeddd177df6b7f02) · Minimoku | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 将两只兔子分别对齐雪板，保留各自配色和围巾 |

所有外部造型均做了游戏用的尺寸调整、顶点压缩、光照烘焙和滑行、翻转、骑乘适配。人物头像由游戏内模型渲染。原始 GLB、FBX 和素材 ZIP 不包含在发布包中。请勿将游戏中的模型作为独立素材再次分发。

本作自制了兔耳滑雪员、星夜配色和柚子队长，以及 16 种伙伴和载具。晶洞、山林、区域建筑和雪道道具由项目脚本建模。Blender 文件含这些自制资产，不含上表原始下载包。

## 音乐与声音

游戏滑行配乐 web/powder.mp3 由 OpenAI Sound 为本项目生成，已嵌入离线版本。风、雪板、拾取与碰撞等音效由 Web Audio 随游戏状态合成。宣传片沿用项目自有的 OpenAI Sound 原创器乐和音效混音，制作过程见宣传片工程说明。

## 开源组件

- [Three.js](https://threejs.org/) r160.1 提供 WebGL 渲染。MIT 许可全文保存在网页包 vendor/LICENSE、单文件版源码及源码包中。
- [Python qrcode](https://github.com/lincolnloop/python-qrcode) 8.2 在构建时生成固定尺寸的二维码编码表。Windows 启动器只使用生成的表，许可全文见 LICENSES.txt。
- 建模与适配使用 Blender 4.5 LTS。游戏运行时不需要安装 Blender。
