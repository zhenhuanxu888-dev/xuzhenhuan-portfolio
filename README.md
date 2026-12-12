# 徐祯焕 · 个人作品集网站（Render Instrument）

纯 HTML / CSS / JS，无需安装和构建。

## 本地预览
- 直接双击 `index.html` 即可打开
- 网址后加 `?skip` 可以跳过开机动画（调试用），例如 `index.html?skip`

## 目录
- `index.html`：页面结构（外壳、屏幕、控制台、各板块）
- `css/style.css`：全部样式；顶部 `:root` 里的变量就是主题色
- `js/util.js`：乱码解码、打字机、合成音效
- `js/ui.js`：液晶屏、光标、按键导航、旋钮、换台、复制、彩蛋
- `js/bird.js`：字符燕子
- `js/loader.js`：加载与拉线开机
- `js/main.js`：开机后的首页入场
- `assets/`：压缩后的素材（原图都在作品集文件夹，未改动）

## 交互速查
- 开机：按住光点向下拉 / 点击光点 / 按 Enter（10 秒不操作自动开机）
- 导航：底部按键、← → 方向键、拖动或滚轮转 CH 旋钮
- MODE 旋钮：粉色 / 夜间主题；SND 开关：按键音效
- 彩蛋：2 秒内连点燕子 5 次

## 作品详情（第三轮起）
- `js/work.js`：作品"频道"框架 + 通用组件（原型播放器、前后对比、看大图、章节导航）
- `js/works/*.js`：每个作品一个文件，用 `App.registerWork(id, {...})` 注册；尚未注册的作品点开会提示"制作中"
- `css/work.css`：频道样式与各作品主题（`data-theme`）
- `prototypes/`：可交互原型（zmind / tianyan-onboarding / tianyan-team / xinghe / shower），`entry.js` 支持 `?entry=` 直达某个场景
- 原型来源：ZMind ← `狂标驾校UI/交互原型.html`（11/25 最新版）；ZMind 改版前后对比的"改版后"图 ← `狂标驾校UI/v2/*-高.png`；蓝耘三个 ← 旧网站仓库 `prototypes/`（已去掉对旧站光标文件的引用）
- Shower（05）原型 `prototypes/shower.html`：按高保真稿用 HTML/CSS/JS 重建的手机 App，单文件、无依赖；`?entry=wash|session|seats|peak|bill|mine` 可直达场景。演示中 1 秒 = 1 分钟。旧的截图热区版代码备份在 `../website-backup/`
