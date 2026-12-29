# Snow Rush 开发说明

## 从仓库开始

游戏的运行资源已经包含在 web 目录内。构建网页只需 Python 3，物理测试只需 Node.js。以下命令在项目根目录执行。

~~~sh
python tools/build.py --qa --zip
node tests/physics.cjs
~~~

输出包括 release/SnowRush.html、release/SnowRush-Web.zip 和开发测试页 build/qa.html。测试页包含诊断接口，不用于发布。若要运行浏览器回归或重做图集，先使用 npm install 安装 package.json 内的开发依赖，并准备 Chrome。浏览器测试脚本主要针对 Windows。仅在项目根目录操作，避免把上级工作区的文件打包。

### 发布说明

游戏版本以 AndroidManifest.xml 的 versionName 和 package.json 为准。service worker 的缓存标识单独更新。发布时先构建网页，再构建扫码启动器和 APK，最后运行 python tools/package.py 校验各端内容一致并生成压缩包。安卓签名文件需在仓库外安全备份，首次克隆时不要用新签名给已有用户发覆盖升级包。

## 运行与再打包

打开 web/index.html 可调试，运行时无 CDN 依赖。使用 Python 3 在项目根目录运行 python tools/build.py --zip，得到单页和网站包。桌面安装 Chrome 或 Edge 即可打开单页。网页源文件已含打包后的游戏模型，无须重做资产。

- web/sim.js 负责每 10 毫秒更新一次的滑行、雪崩、碰撞、技能与分数。node tests/physics.cjs 运行物理测试。
- web/view.js、alpine.js、effects.js、props.js 和 menu.js 负责游戏与首页的 3D 渲染。
- web/forms.js、rides.js 为自制角色和坐骑，web/cast.js 是经过适配的外部游戏造型，web/guests.js 和 enamel.js 为动作和材质。外部作品的源地址见 CREDITS.md。
- web/game.js 管理存档、控制和界面。存档键为 snowrush-v1。单页、APK 和网站因源不同分别保存。
- 在 Android SDK 35、Build Tools 35.0.0 与 JDK 17 环境设置 ANDROID_HOME 和 PATH 后，运行 python tools/apk.py。首次构建会创建独立的本地签名，仅保存在 build/private。若使用自己的新签名则不能直接覆盖原签名应用。
- Windows 扫码版使用 .NET Framework 4.x 和 Python qrcode 8.2。生成网页后执行 python tools/share.py。二维码由固定版式的编码表生成。只通过用户选择的私有地址分发 HTML，停止后端口关闭。
- 使用 node tools/meshes.cjs 和 Blender 4.5 的 Python 运行 tools/models.py，生成 art/SnowRush.blend 和地形岩石。设定 BLENDER_USER_CONFIG 到可写目录可避免工作环境的扩展缓存警告。
- 重新处理外部模型需从相应作者页获取原始文件。将 Stella 的 GLB 放至 build/assets/stella.glb，小战士原始 ZIP 中的 source/model.glb 放至 build/assets/model.glb，其余 5 份 GLB 分别命名为 redpanda、chick、panda、sheep、bunny。然后使用含 bpy 4.5 和 NumPy 的 Python 运行 tools/bake.py，再运行 node tools/pack.cjs、node tools/portraits.cjs 和 node tools/icon.cjs。外部下载物本身不在源码包内。
- 测试和素材生成脚本使用 Node.js、Playwright、sharp 与 Chrome，可设置 NODE_LIB 为 Playwright 包路径、NODE_LIB_ROOT 为 node_modules 路径、CHROME_PATH 为浏览器可执行文件。python tools/build.py --qa 生成独立调试页，之后可运行 node tests/walk.cjs 或追加 touch 进行回归。node tests/production.cjs 可直接检查没有测试接口的交付单页。
- 含 Android 专用验证脚本。仅对本项目的独立 SnowPixel 测试镜像运行。正式游戏没有 ADB 依赖。



## 1.1.1 画面恢复与测试

web/display.js 在绘制中断期间冻结游戏，验证重绘结果后才允许继续。web/compat.js 是 Canvas 2D 兼容渲染器。它与 3D 版本共享物理模拟，使用 web/compat_art.js 中从本项目模型生成的视图。更新模型后用 node tools/compat_art.cjs 重建。3D 运行期间不会解码整套兼容图。

运行 python tools/build.py --qa 后，node tests/render-recovery.cjs 测试丢失、恢复、空白帧、禁用 WebGL、移动触屏和设置页。node tests/long-course.cjs 持续驱动游戏并检查绘制、镜头及场景资源数量。node tests/white-baseline.cjs 用于回溯旧问题，需先将 1.1.0 的 HTML 副本放到 build/white/old.html，旧版不随源码包分发。
