# John的个人博客

[访问博客](https://jintaohu94.github.io/) · [课程笔记](https://jintaohu94.github.io/notes/) · [摄影随记](https://jintaohu94.github.io/photos/) · [订阅](https://jintaohu94.github.io/atom.xml) · [查看发布进度](https://github.com/jintaohu94/jintaohu94.github.io/actions)

John Hu 的个人博客。用 Hexo 8 和自制主题「江畔」生成，托管于 GitHub Pages。

## 在本机预览

在仓库根目录打开终端。推荐 Node.js 24 和 Git。第一次使用或依赖清单有变化时，执行 `npm ci --ignore-scripts`。Windows PowerShell 若限制运行脚本，可将命令中的 `npm` 写成 `npm.cmd`。

```sh
npm start
```

在浏览器打开 [本机预览](http://127.0.0.1:4000/)。保存文章后刷新页面。用 Ctrl+C 停止服务。修改配置、脚本或朗读清单后重启预览。

右上角调色盘可切换「手绘双栏」与「晚霞大图」。选择会保存在当前浏览器。两种布局共用[主题配置](themes/jiangpan/_config.yml)中 `profile` 下的兴趣和简介。

手绘首页的大图支持点亮信号、拖动右侧波形调频，也可用键盘左右键调频。左栏自动选取最新的四篇文章，点击书桌插画进入最新文章。右栏按[朗读清单](themes/jiangpan/voices.json)展示三段上海随记。点击小船可播放或暂停当前一段，拖动列表里的波形可调整进度，点击标题查看原文。朗读根据随记日期与摘要在本机用 [MeloTTS](https://huggingface.co/myshell-ai/MeloTTS-Chinese) 合成。

在[主题配置](themes/jiangpan/_config.yml)的项目下填写 `post`，值为对应文章的网址名，如 `brain-atlas`。两套首页会用项目名和一句话简介，点击标题或配图打开项目，「使用教程」链接到原文。其他文章沿用原来的跳转方式。

每次生成时，[标题字体脚本](scripts/story-font.js)会用 `tools/fonts/` 中的 Noto Serif SC 字库提取文章标题、副标题、项目名和手绘首页最新文章摘要所需的字。文章页单独加载包含正文各级标题的字体。新文章自动更新字库和缓存地址。字体许可见 [OFL](themes/jiangpan/source/assets/noto-serif-sc-LICENSE.txt)。

## 写一篇文章

1. 运行 `npm run draft -- shanghai-walk`，编辑 `source/_drafts/shanghai-walk.md`。请把示例短名换成这篇文章独有的文件名。标题、文件名、分类和标签都支持中文。
2. 完成后运行 `npm run publish -- shanghai-walk`，将稿件移到本地 `source/_posts/`。检查文件头的发布日期和分类。已发布文章尽量保留日期与文件名，两者决定访问地址。
3. 图片放在 `source/images/shanghai-walk/`，正文中使用 `![黄浦江畔的晚霞](/images/shanghai-walk/river.jpg)`。文件名区分大小写。
4. 用 `npm start` 检查排版。草稿默认不显示。如需预览草稿，可在本机运行 `npm start -- --draft`。结束预览后按 Ctrl+C。

可直接编辑 [已发表文章](source/_posts)。常用文件头如下，按需删掉可选字段。

```yaml
---
title: 上海散步
date: 2026-01-01 09:00:00
description: 沿着黄浦江看晚霞。
categories: personal
tags: [Travel]
series: 上海随记
cover: /images/shanghai-walk/river.jpg
---
```

- 分类可用 `Note`（数学笔记）、`personal`（摄影随记）、`skill`（写作与排版）、`Share`（实用分享）、`life`（生活随笔）。
- 课程笔记同时填写 `subject`（学科）和 `series`（课程），如 `subject: 机器学习`、`series: 统计学习方法`。在同一课程中，`lesson: 1` 表示排序值为 1，可用 1.5 在 1 和 2 之间插入新笔记。未填顺序的排在最后。首页和归档始终按日期展示。
- 只填 `series` 时，文章按发表时间排列在「其他系列」中。设置 `album: true` 或加入「上海随记」会把文中图片加入摄影页。`topic` 可为系列文章补充小标题。
- 行内公式写作 `$x^2$`。独立公式用上下各一行 `$$` 包裹。代码块标记语言名称即可高亮。
- 文章日期使用上海时间。将来日期的文章只会在日期到达后再次构建时出现。

## 发布到线上

先在本机运行 `npm run build`。命令生成并检查页面、链接、图片、搜索索引、订阅和站点地图。用 `npm run preview` 可以预览生成的静态文件。

确认要公开的文件后执行以下命令。请替换示例里的短名和标题。没有图片时跳过添加图片的命令。

```sh
git status --short
git add -- source/_posts/shanghai-walk.md
git add -- source/images/shanghai-walk/
git diff --cached --stat
git commit -m "发布《上海散步》"
git push origin main
```

推送到 `main` 后，[GitHub Actions](.github/workflows/pages.yml) 会重新构建、检查并部署 `public/`。在 [发布记录](https://github.com/jintaohu94/jintaohu94.github.io/actions) 查看进度。检查失败时，线上继续显示上一次成功的版本。

**这是公开仓库。** `source/_drafts/` 默认不会被 Git 跟踪。未公开的图片也要单独保管。请勿提交令牌、账号配置、个人备份或未发表的材料。

## 维护

| 位置 | 用途 |
| --- | --- |
| [站点配置](_config.yml) | 站名、时区、链接与分页 |
| [关于我](source/about/index.md) | 个人介绍 |
| [项目](themes/jiangpan/_config.yml) | 在 `projects` 中维护项目简介、链接、封面和技术标签 |
| [友链](themes/jiangpan/_config.yml) | 在 `friends` 中添加确认收录的站点 |
| [主题配置](themes/jiangpan/_config.yml) | 头像、座右铭、分类、标签与系列 |
| [首页素材](themes/jiangpan/source/assets/) | 脑科学与数学手绘插图、随记 MP3 和晚霞横幅 |
| [主题](themes/jiangpan/) | 页面模板、样式、图标和本地字体 |
| [渲染与索引](scripts/) | Markdown、KaTeX、站内搜索、Atom 与站点地图 |
| [发布检查](tools/verify.cjs) | 保护[已公开的历史路径](tools/legacy-paths.json)和[页内书签](tools/legacy-anchors.json) |

站内搜索按需读取本站生成的索引。每篇文章末尾都有独立的「文章讨论」，可以匿名评论、回复或选填昵称。支持 Markdown、LaTeX 公式和发送前预览。行内公式可用 `$x^2$` 或 `\(x^2\)`，独立公式另起一行，用 `$$…$$` 或 `\[…\]` 包裹。请勿填写联系方式等隐私信息。

新文章自动显示讨论区。原文章头部的 `comments: false` 仅属于旧版评论系统，现有讨论按文章的固定网址区分。更新旧文时请保留日期和文件名。原有留言和友链申请保留在[留言板](source/guestbook/)。用「管理留言」按编号隐藏或恢复评论和留言。

[线上留言板](https://jintaohu94.github.io/guestbook/)、全站浏览量和红心由[独立的互动服务](interaction/README.md)保存。访客无需账号，点亮红心后可以再次点击取消。正常发布文章无需重新部署互动服务。

GitHub Pages 构建时通过 `/api/status` 读取一次全站公开浏览量和喜欢数，不增加计数。页脚在实时请求成功后更新数字并启用点赞。若网络异常，页脚会标明「发布时统计」或「上次加载的统计」，也可点「重新加载」。如果构建时也无法取得统计，发布照常进行，页脚会提示重试。

本机预览使用独立的本地数据库，测试留言和统计不会随文章发布。运行 `npm test` 可用隔离数据验证。构建时还会检查每个页面都有同一个 HTTPS 互动服务地址。

友链申请不会自动发布。确认后，可将 `friends: []` 换成以下格式，每个站点一组。示例中的文字和地址请换成对方的资料。

```yaml
friends:
  - name: 朋友的博客
    url: https://example.org/
    description: 一句话介绍
```

站名和问候语使用马善政手写体，标题和正文使用 Noto Serif SC 和 Noto Sans SC 的子集，许可文件在 [assets](themes/jiangpan/source/assets/) 下。公式使用 KaTeX，随站点分发相应字体和许可文件。

