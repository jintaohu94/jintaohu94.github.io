---
title: TeX技巧系列（一）
title_id: TeX技巧系列（一）
date: 2020-05-14 09:00:00
updated: 2020-06-09 20:04:11
description: 在 WinEdt 中指定 TeX Live 的编译路径，再设置 SumatraPDF，方便在文档与源码之间来回查找。
categories: skill
tags:
  - TeX
comments: false
series: TeX 技巧
topic: WinEdt 与 SumatraPDF 配置
cover: /assets/covers/editor.svg
historical: true
---

## TeXLive 2020 +WinEdt10.3+SumatraPDF配置

首先需要先分别把TeXLive 2020、WinEdt和SumatraPDF分别下载并安装。TeXLive 2020文件比较大，可以参考我的博客[TeX 技巧系列（零）](/2020/05/14/TeX-skill-0/)安装。WinEdt10.3和SumatraPDF都是比较轻量级的应用，安装比较方便，我就不再赘述。其中WinEdt是一款收费的应用，只有30天的试用期， 这里我给出链接，大家自己下载哦。

百度网盘链接`https://pan.baidu.com/s/1RhXdKPgrRapqmQKafEEFfA`

提取码：ohqo

<!-- more -->

1. 下载完成之后就是更改WinEdt10.3的配置了。先配置编译引擎为TeXLive 2020。选择Options->Execution Modes->Tex System，把TeX Root更改为TeX Live 的安装路径，把TeX Bin中的路径更改为TeX Live子文件夹”\bin\win32”，后面的两个选择Auto-detect就可以了，点击应用后会自动刷新编译器。不会的看下面图示。

![设置 TeX Live 的安装目录和编译路径](/images/TeX-skill-1/tex1-1.png)

2. 然后更新PDF预览器。在Options->Execution Modes->PDF Viewer 中把包含SumatraPDF.exe的路径替换原来路径，这样就行了。选择SumatraPDF是因为这个阅读器非常轻量，而且能够支持反向搜索，点击PDF中的文字可以快速定位到相应的代码位置，非常方便。

![设置 SumatraPDF 预览器的路径](/images/TeX-skill-1/tex1-2.png)

以上就是我们开始TeX计划的全部准备啦，下面我们就开始编写吧。
