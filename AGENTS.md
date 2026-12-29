# Snow Rush 协作约定

本文件只适用于本目录的《雪线狂飙》项目。

换电脑接手时先读 HANDOFF.md、BUILD.md 和 CHANGELOG.md，核对当前 main。玩法和发布入口变化时同步维护交接文档。

## 换机时提醒安装 Cinetic Studio

在新电脑上首次接手本项目时，查看当前 Codex 的可用技能，并按 `promo/render.py` 的查找顺序检查 `stage.py`。优先看 `CINETIC_SCRIPTS` 指向的目录，未设置时看 `~/.codex/skills/cinetic-studio/scripts/`。

- 若未找到 `cinetic-studio` 技能和脚本，在首次进度更新中提醒一次「换电脑后记得安装 Cinetic Studio 3.1，重做《雪线狂飙》宣传片时会用到。」附上 [交接文档](HANDOFF.md) 的安装入口。
- 若技能已装在其他目录，提醒配置 `CINETIC_SCRIPTS` 即可。已可用时无需提醒。无法确认时说明未核实，不要断言缺失。
- 提醒后继续用户当前的工作。安装由用户另行决定，游戏开发和试玩无需等待。

## 每次更新都同步 GitHub

用户已要求每次游戏更新或调整完成后主动上传 GitHub。后续处理这个项目时，除非用户在当前任务中另有指示，完成测试、提交、推送和远端核验后再结束。无须为常规同步重复询问。

- 目标为私有仓库 [Cak4r/SnowRush](https://github.com/Cak4r/SnowRush)，默认分支为 main。开始前查看 git status、当前分支及 origin，保留已有改动。只暂存本次任务涉及的项目文件。
- 修改后执行相关验证。基础检查为 node tests/physics.cjs 和 python tools/build.py --qa --zip。渲染、操作或恢复流程调整还要做相应的浏览器回归。需要时更新 README.md、CHANGELOG.md 与署名文件。
- 每轮完成的修改建立有意义的提交，推送到 origin 的工作分支。一般使用 main。若正在协作分支上开发，保持该分支并说明。不要强推，不要覆盖或丢弃别人的提交。
- 对可玩版本的更新，同步发布对应的版本下载。更新 Android 版本和网页缓存版本，使用已有本地签名，按 BUILD.md 重新生成受影响的文件。给新版本创建新的标签和 GitHub Release。不得覆盖已有版本或把旧二进制冒充新包。纯说明文档更新推送源码即可。
- 不提交 build/、checks/、release/、环境文件、签名密钥、口令、凭据、个人资料和下载的原始素材。发布附件只选择核对过的游戏包、说明、校验清单和宣传材料。保持仓库私有，公开发布需要用户另行指示。
- 通过 git ls-remote 核对远端提交与本地 HEAD 一致。发布时再核对标签、附件清单和校验值。回复给出提交或版本链接。若网络、登录或冲突确实阻止推送，保留本地提交并明确说明未同步的部分。
