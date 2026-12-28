# 两人小灶 · Dinner for Two 🍲

**两个人都说「随便」的时候，先让小饭碗提个建议。**

[打开网页版](https://michael-cqu.github.io/dinner-for-two/) · [使用说明](GUIDE.md) · [多人同步开发指南](MULTIPLAYER.md) · [离线版下载](https://github.com/Michael-CQU/dinner-for-two/raw/refs/heads/main/docs/index.html)

<p align="center">
  <img src="preview/menu.png" width="32%" alt="点菜页，左边是分类，右边是带插画、评分与吃过次数的家常菜">
  &nbsp;&nbsp;
  <img src="preview/card.png" width="52%" alt="可保存的菜单卡，豆豉鲮鱼油麦菜配番茄炒蛋">
</p>

在 48 款家常菜、主食、甜品、零食和饮料里选一餐。你可以分配谁下厨，给这顿饭写评价，也可以把两道菜做成一张 3∶4 的菜单卡。

**免登录，单机体验。** 人物和历史记录都是示例。页面刷新后恢复初始状态，两台手机打开同一网址不会同步。已保存的菜单卡可以保留。

## 先试一顿

1. 选择「今天」和「晚餐」。点 **帮我选**，不满意就换一组。
2. 点 **生成双人菜单卡**，保存图片发给饭搭子。也可以手选恰好两道未修改的内置菜，点「选好了」后制图。
3. 点 **加入菜单**，选下厨的人，写口味备注，确认菜单。
4. 在「饭桌」点 **吃完了**，给菜打星。只有已吃完的餐次会计入常吃榜。

想跟朋友一起玩？同一台手机可以在「我们」点头像轮流选菜。开发者可查看[如何接入独立的多人后端](MULTIPLAYER.md)。

## 本地运行与修改

直接下载并用浏览器打开 [docs/index.html](docs/index.html) 即可离线使用。修改源码再构建时，建议安装 Node.js 22 或 24。

```sh
git clone https://github.com/Michael-CQU/dinner-for-two.git
cd dinner-for-two
npm ci --ignore-scripts
npm run build
npm test
```

| 想改什么 | 从这里开始 |
| --- | --- |
| 菜品、分类、示例记录与统计 | [src/menu.js](src/menu.js) |
| 点菜、收藏、评价和饭桌 | [src/app.js](src/app.js) |
| 界面与样式 | [src/view.wxml](src/view.wxml)、[src/style.wxss](src/style.wxss) |
| 菜单卡的构图、颜色与导出 | [src/card.js](src/card.js) |
| 插画与打包清单 | [src/img](src/img)、[src/assets.json](src/assets.json) |
| 网页生成与浏览器适配 | [build.cjs](build.cjs)、[src/mount.js](src/mount.js) |

构建脚本会把模板编译成 Vue 渲染函数，并将样式、运行时和清单里的图片一起写入单个 HTML。这个仓库可直接部署为普通网页。

## 部署自己的副本

1. Fork 仓库，按需修改并重新构建，提交源码和最新的 `docs/index.html`。不要把私人资料、密钥或真实照片放进仓库。
2. 打开仓库的 **Settings → Pages**，选择 **Deploy from a branch → main → /docs → Save**。
3. 等待 Pages 部署成功。在手机上打开设置页显示的网址，并把副本 README 的演示和下载链接换成自己的地址。详情见 [GitHub Pages 发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 隐私与反馈

单机页面不连接业务服务器，不访问相册，不发送点菜与评价记录。在线访问时，GitHub Pages 会按其[官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)记录访问者 IP。也可以下载单文件后离线打开。

欢迎用 Issue 分享下一道想加的菜，或附上复现问题的步骤。公开反馈请使用示例资料并遮住个人信息。提交改动前请运行测试，确认离线页面能够独立打开。

## 授权

本项目代码采用 [MIT 许可](LICENSE)。厨房、人物和菜品使用 AI 生成的示例插画，插画与第三方组件请参阅[素材与第三方许可](NOTICES.md)。
