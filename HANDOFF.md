# 雪线狂飙 · 跨电脑交接

> [!IMPORTANT]
> **换电脑后，记得安装 Cinetic Studio 3.1。** 重新渲染 30 秒宣传片时会用到。试玩、修改游戏和观看成片都可以跳过这一步。
>
> 打开 [Cinetic Studio 官方安装说明](https://github.com/Leonxlnx/cinetic#install-studio)，选择 `cinetic-studio` 技能。装好后按 [宣传片工程说明](promo/README.md#重建) 检查依赖。如果装在其他位置，将 `CINETIC_SCRIPTS` 指向包含 `stage.py` 的脚本目录。
>
> 也可以在新电脑上直接对 Codex 说「请检查这台电脑上的 Cinetic Studio 3.1，缺少就帮我安装，然后用雪线狂飙的宣传片工程试渲染一帧。」

**交接基线为 v2.0.0，2026 年 12 月 29 日。** 源码位于 [Cak4r/SnowRush](https://github.com/Cak4r/SnowRush)，仓库为私有，日常开发分支为 main。[版本下载](https://github.com/Cak4r/SnowRush/releases/tag/v2.0.0) 提供电脑单页、安卓包、扫码启动器、网站、源码、模型和演示。下文的测试数字只对应此版本。后续开发先检查远端是否已更新。

## 新电脑先做这几步

1. 登录有仓库权限的 GitHub 账号，安装 Git、Python 3、Node.js 和 Chrome。只想试玩时，直接下载发行版中的 SnowRush.html 即可。
2. 选择自己的开发目录，首次克隆执行以下命令。目录中有未提交改动时先检查，保留自己的工作。

~~~powershell
git clone https://github.com/Cak4r/SnowRush.git
Set-Location SnowRush
git status -sb
git remote -v
git log -1 --oneline
git describe --tags --always
python tools/build.py --qa --zip
node tests/physics.cjs
node tests/season.cjs
node tests/density.cjs
~~~

3. 用浏览器打开 **release/SnowRush.html**，在「选坐骑」选择极光雪摩托，从晴空雪谷试滑。约 266 米进入第一座冰洞。按 C 切镜头，暂停打开设置，切换画质后确认里程、队伍和镜头保留。想试真实难度请返回首页选「雪崩追逐」。
4. 需要浏览器回归或重做头像时再运行 npm install。工程根目录执行 npm run test:browser 及 npm run test:quality。运行环境与其他构建依赖见 [BUILD.md](BUILD.md)。仓库里的运行资源已经就绪，普通网页开发不需要 Blender、Android SDK 或原始模型下载。
5. 已经克隆过的电脑先执行 git status -sb 和 git fetch origin --tags。确认当前分支及工作区后再用 git pull --ff-only。若只需重现交接版本，可用 git worktree add --detach ../SnowRush-v2 v2.0.0 单独建一个检出目录。

**给下一台电脑上的 Codex**　打开克隆下来的 SnowRush 目录，读取 AGENTS.md、HANDOFF.md、BUILD.md 和 CHANGELOG.md，核对本地与 origin/main，保留已有改动。每次游戏调整完成后主动测试、提交、推送和核验。可玩版本的改动还要更新版本号、缓存标识，创建新标签并发布对应下载。不要强推或覆盖旧版本。Git 同步源码，聊天记录、签名私钥和游戏本地存档不会跟随 Git 迁移。

## 本轮玩法与调参依据

追逐与练习共用同一套伙伴规划。练习允许从图鉴指定起始坐骑。平衡测试只统计世界里新生成的机会，初始装备、暖屋和路牌不计入。一个红色车库只算一次。

| 内容 | 本轮决定 | 修改入口 |
|---|---|---|
| 刷新密度 | 首段只保证第一个常见伙伴。每 850 米分区，根据路线和随机种子在开场、洞前、高空、谷底和区段末尾取舍。每段至多 5 次 | web/sim.js 的 distribution 和 Encounters.plan |
| 企鹅 | 数量最多，前进较慢，容易追上。常见地面伙伴在部分主题换成滑龟、小熊猫或拳套 | web/almanac.js 的 rides、routes 和 web/sim.js 的 add |
| 雪怪 | 只在晴空雪谷、余晖狼岭、极光冰原、风翼峰的特定洞前或谷地出现。安排两只雪怪至少间隔 1,160 米 | Encounters.plan 中的 chill 与 yetiRest |
| 雪摩托 | 追逐中只有带「车库」标牌的红门提供。首段车库抽取概率 20%，后续符合间隔条件的分区按 24% 抽取。两次车库的分区编号至少相差 3，长时间没出现时第 6 段保底 | garageLegs、garagePity、firstGarage、garageChance 和 interact |
| 同乘 | 一大一小两席加一名飞行领航。鹿橇只载一大一小。雪怪首次碰撞后趴滑，可带一名小伙伴。同类乘客接替，受撞优先掉乘客 | web/sim.js 的 addSeat、changeMount、hurt 和 web/caravan.js |
| 难度 | 缩短空翻和整串收集的尾焰，降低空闲回能，后程增加变线障碍和雪崩压力。落地辅助、雪具屋和练习保留 | web/sim.js 的 land、collect、course、tick |
| 触屏 | 左右半屏点按，按住持续转向，开局约 3 秒引导，之后无常驻转向标识。跳跃与技能独立，旧滑动操作可选 | web/game.js、web/season.css、tests/halves.cjs |
| 画质 | 自动、流畅、均衡、精细、极致。档位控制像素预算、模型细节、雪花、林木与可见距离，碰撞几何与积分相同 | web/view.js 的 resize、selectRider，web/alpine.js 的 Slopes |
| 视觉与声音 | 贴坡冰拱、晶簇、暖灯与雪檐，洞内镜头降低。七个区域有不同地标。游戏音乐和音效分开开关 | web/glacier.js、vista.js、piste.js、props.js、forms.js、rides.js、partners.js、sound.js |
| 成长 | 21 项挑战、8 个等级、5 项可切换专长、救援火箭、星夜套装。结算时累计获得与余额分开，续跑只允许一次 | web/almanac.js、web/season.js、web/game.js |

### 如何复测密度和难度

运行 node tests/density.cjs --full。该命令按计划相遇位置统计，不等于成功骑上次数。抽样来自 1,600 个固定种子，每个种子生成 7 段，合计 9,520 公里。区域按顺序轮换，起始区域按种子序号轮换。每段内动物还会移动，实际追上位置取决于玩家速度和横向选择。

| 模拟统计 | 本轮调低前的开发版 | v2.0.0 |
|---|---:|---:|
| 所有相遇机会，含车库 | 137,600 | 38,431 |
| 平均每公里 | 14.45 | 4.04 |
| 企鹅 | 27,200 | 16,678 |
| 雪怪 | 11,200 | 2,194 |
| 雪摩托车库 | 11,200 | 2,186 |
| 晴空雪谷直滑能通过首个 850 米区段 | 151 / 220 | 17 / 220 |
| 直滑期间凑齐三名同伴 | 59 / 220 | 0 / 220 |

新版机会占比约为企鹅 43.4%、雪怪 5.7%、雪摩托 5.7%。其余为地区伙伴和其他装备。规划距离的最小约束为 130 米，本批样本最短约 136 米。不同区段有位置扰动。车库最短间隔约 2,539 米，雪怪约 1,180 米。调低前为本轮中间开发版，旧版对照值为当次记录。

另以相同的 220 组追逐种子运行三种固定输入，每局最多模拟 180 秒，不复活。完全不按键时距离中位数为 531 米，每次蓄满合理释放技能时为 924 米，再加规律长跳时为 3,968.5 米。最后一组有 7 局在时间上限时仍存活。此项用于观察重复动作的收益，不能代替玩家试玩或真实手机帧率。

- tests/season.cjs 用正常操控走完全部 21 个挑战，另含受控碰撞与结算单测。不要用直接改分数的方式判断任务是否可达。
- tests/quality.cjs 的可复现满队路线使用练习雪摩托、种子 13107，约 135 米开技能、336 米俯冲、394 米查看队伍。测试只固定起始随机种子，正式游玩的刷新位置会变化。
- tests/season-ui.cjs 用临时测试存档验证购买、换人、暂停、救援、存档迁移与音乐。tests/render-recovery.cjs 主动注入渲染错误，预期可看到模拟报错日志。tests/long-course.cjs 检查 6,300 米以上的连续渲染。

## 文件、签名与发布

- **修改源码**　以 web/ 为准。release/ 下文件由构建脚本生成，直接改它们会在下次构建丢失。build/qa.html 包含测试接口，禁止拿它发布。正式包离线运行，Web 静态版另有 web/sw.js。
- **持久化**　存档键 snowrush-v1。旧存档由 Almanac.upgrade 补齐字段。电脑单页、扫码页面、HTTPS 站点和 APK 各自保存。测试请使用临时浏览器配置。
- **模型与音频**　art/SnowRush.blend 含 39 个自制集合，角色阵列为默认相机，Ice pass 相机对准独立冰洞。游戏运行时用脚本建模，修改 Blender 文件不会自动回写游戏。外部角色的许可、出处和改动见 CREDITS.md。原始下载、未混音的素材、临时工程不进 Git。
- **安卓覆盖更新**　现有签名保存在原机工程的 build/private 下。若要在另一台电脑签发可覆盖安装的 APK，先通过个人安全渠道单独转移原签名与相应口令文件，核对签名证书。它们不在仓库、下载合集或交接文档中。缺失时 tools/apk.py 会创建新的本地签名，只适合独立测试，无法覆盖原签名应用。不要直接卸载有进度的旧版。
- **版本发布**　更新 package.json、android/AndroidManifest.xml 的 versionName 和递增的 versionCode、web/sw.js 缓存名。重建网页、APK 和 Windows 启动器后，运行 python tools/package.py。只从已核验的清单选附件上传，确认仓库仍为私有。核对远端分支、标签、附件名、大小和 SHA-256。标签 v2.0.0 对应本次源码，后续发布使用新版本。

## 本次回归与后续事项

正式单页在 Chrome 离线模式下完成了键盘、触屏、换人、两种视角和本地存档检查。Edge 和 Windows 下的 WebKit 通过离线启动、选角、起跳、换镜头和暂停检查。画质回归在 1,280 × 720、390 × 844 与 844 × 390 三个窗口切换全部五项，并检查从兼容画面恢复。连续测试滑过 6,340 米，采样 2,325 帧，没有检测到空白帧。另在 3,166 米的构造场景测试 3D 中断和恢复。Windows 启动器通过本机回环、二维码解码、内容一致性和错误路径检查。

安卓连续试玩使用发布 APK，自由练习选车后由真实刷新规则决定沿途伙伴，未输入测试种子。演示约 43 秒，无音轨。另有 30 秒宣传片，使用编排镜头与本项目的立体声配乐。两份演示用途不同。

本次 Android 15 测试模拟器启动阶段曾出现系统界面无响应，另有一次横屏启动显示黑帧，转为竖屏后恢复。停止并单独冷启动后，横屏能正常显示首页并进入雪道。未能将该现象确定为游戏逻辑或模拟器图形驱动中的单一原因。换机时可优先检查横屏冷启动、连续切换方向、切后台再回来，以及兼容画面切回 3D。

先用实体安卓和 iPhone 各试玩一轮，比较低端设备的帧率、触屏误触及进出冰洞时的可见性。当前覆盖了桌面浏览器、触屏仿真与 Android 15 模拟器，不能视为真机验收。调平衡时建议一次只改一组参数，保留更新前后的密度统计，并分别关注无操作、主动使用技能和技巧型玩家的表现。
