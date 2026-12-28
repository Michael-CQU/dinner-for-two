<a href="https://michael-cqu.github.io/dinner-for-two/"><img src="preview/header.jpg" width="100%" alt="两人小灶 · Dinner for Two，今天吃什么？一起挑两道。点击打开网页版"></a>

<p align="center">
  <strong><a href="https://michael-cqu.github.io/dinner-for-two/">在线点菜</a></strong> · <a href="GUIDE.md">图文教程</a> · <a href="https://github.com/Michael-CQU/dinner-for-two/raw/refs/heads/main/docs/offline.html">离线版</a> · <a href="MULTIPLAYER.md">多人同步</a>
</p>

**两人小灶** 是一个给两个人用的家庭点菜网页。两个人都说「随便」时，就让小饭碗从菜单里挑两道。吃完打个星，下次想吃什么，可以先翻翻你们的好评榜。

> **免登录，单机体验。** 两个人可以在同一台设备上轮流选菜。刷新会恢复示例记录，不同手机暂不实时同步。想把这顿饭留下来，记得先保存菜单卡。

## 从选菜到开饭

<p align="center">
  <a href="preview/select.jpg"><img src="preview/select.jpg" width="30%" alt="第一步，切换到晚餐，从分类中选菜"></a>
  <a href="preview/random.jpg"><img src="preview/random.jpg" width="30%" alt="第二步，点帮我选，得到豆豉鲮鱼油麦菜和番茄炒蛋"></a>
  <a href="preview/confirm.jpg"><img src="preview/confirm.jpg" width="30%" alt="第三步，选一起做，备注番茄多留点汤汁，确认菜单"></a>
</p>

1. **选一餐**　点午餐或晚餐，从 48 款菜品、主食、甜点、零食和饮料里挑自己喜欢的。
2. **试试手气**　还没选菜时点「帮我选」。不满意就「换一组」，满意就「加入菜单」。
3. **约好谁下厨**　可以选「一起做」，再留一句「番茄多留点汤汁，想拌饭」。

## 把今晚的菜单发给饭搭子

选好两道未修改的内置菜品，点 **选好了 → 生成双人菜单卡**。也可以从「帮我选」的推荐页直接生成。

- **发小红书**　每次打开预览，「带体验二维码」默认关闭。直接点「保存图片」，卡片底部只保留「幸福时刻」和两颗爱心。
- **请好友试试**　打开「带体验二维码」再保存。好友长按识别图中二维码，就能打开[公开体验页](https://michael-cqu.github.io/dinner-for-two/)，自己挑两道菜。

<p align="center">
  <a href="preview/card.png"><img src="preview/card.png" width="45%" alt="无二维码的菜单卡，豆豉鲮鱼油麦菜配番茄炒蛋，落款幸福时刻"></a>
  <a href="preview/card-qr.png"><img src="preview/card-qr.png" width="45%" alt="同一份菜单，带公开体验页二维码"></a>
  <br>
  <sub>左图无二维码，右图带体验二维码 · 1080 × 1440 像素 · PNG · 点图查看原图</sub>
</p>

两张图都不含昵称、备注或评价。二维码只包含公开网址，扫码不会同步你的菜单。

## 饭后记一笔

<p align="center">
  <a href="preview/table.jpg"><img src="preview/table.jpg" width="30%" alt="饭桌里查看待开饭的菜单，也可以改菜或取消"></a>
  <a href="preview/review.jpg"><img src="preview/review.jpg" width="30%" alt="给油麦菜打五星，写一句评价，选一张内置配图"></a>
  <a href="preview/ranking.jpg"><img src="preview/ranking.jpg" width="30%" alt="按评分、常吃次数或最新评价回顾菜品"></a>
</p>

在「饭桌」点 **吃完了** 才会记录次数。一顿饭里，同一道菜只计一次。去「评价榜」看看哪道菜分数最高，哪道菜最常上桌。

[看完整图文教程](GUIDE.md) · [在同一台手机上轮流点菜](MULTIPLAYER.md) · [提议下一道菜](https://github.com/Michael-CQU/dinner-for-two/issues)

---

## 运行与开发

可以直接[在线点菜](https://michael-cqu.github.io/dinner-for-two/)，也可以[下载单文件离线版](https://github.com/Michael-CQU/dinner-for-two/raw/refs/heads/main/docs/offline.html)后用浏览器打开。开发者可以用 Node.js 22 或 24 在本地构建。

```sh
git clone https://github.com/Michael-CQU/dinner-for-two.git
cd dinner-for-two
npm ci --ignore-scripts
npm run build
npm test
```

- [docs/index.html](docs/index.html) 是扫码入口，内置首屏插画，其余菜图按需从同站的 `docs/img/` 加载。支持 Service Worker 的浏览器会在后台缓存页面和看过的插画。
- [docs/offline.html](docs/offline.html) 包含全部原画，单独保存这一个文件就能断网使用。

<details>
<summary><strong>想换菜品、改界面或设计自己的菜单卡？</strong></summary>

| 想改什么 | 从这里开始 |
| --- | --- |
| 菜品、分类、示例记录与统计 | [menu.js](src/menu.js) |
| 点菜、收藏、评价和饭桌 | [app.js](src/app.js) |
| 界面与样式 | [view.wxml](src/view.wxml)、[style.wxss](src/style.wxss) |
| 菜单卡的构图、颜色与导出 | [card.js](src/card.js) |
| 插画与打包清单 | [img](src/img)、[assets.json](src/assets.json) |
| 网页生成与浏览器适配 | [build.cjs](build.cjs)、[mount.js](src/mount.js) |

</details>

<details>
<summary><strong>把自己的副本部署到 GitHub Pages</strong></summary>

1. Fork 仓库，按需修改并重新构建，提交源码和整个 `docs/` 目录，包括 `sw.js` 和 `img/`。请勿提交私人资料、密钥或真实照片。
2. 打开 **Settings → Pages**，选择 **Deploy from a branch → main → /docs → Save**。
3. 部署成功后，在手机上打开设置页显示的网址。把 [build.cjs](build.cjs) 中的 `demoURL` 换成这个网址，重新构建并提交，菜单卡的二维码就会指向你的副本。记得同步更新文档链接和带码示例图。

参考 [GitHub Pages 发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。如果想让不同设备同步菜单，请继续阅读[多人同步开发指南](MULTIPLAYER.md)。

</details>

## 代码镜像

[GitHub 主仓库](https://github.com/Michael-CQU/dinner-for-two) · [Gitee 公开镜像](https://gitee.com/Michael-CQU/dinner-for-two)

请在 GitHub 提交改动。合入 `main` 后，[备份任务](.github/workflows/backup.yml)会复制主分支和标签，每天也会自动核对一次。遇到分叉时会停止覆盖并报告错误。Fork 后这项任务默认跳过，不影响独立部署。

## 隐私与许可

- **数据**　单机版不访问相册，不上传点菜或评价记录。在线访问时，GitHub Pages 会按其[官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)记录访问者 IP。公开反馈请使用示例资料并遮住个人信息。
- **代码**　采用 [MIT 许可](LICENSE)。提交改动前请运行测试，确认网页仍可离线打开。
- **插画**　厨房、人物和菜品配图由 AI 生成。插画和第三方组件的使用范围见[素材与第三方许可](NOTICES.md)。
