---
title: TeX技巧系列（零）
title_id: TeX技巧系列（零）
date: 2020-05-14 08:00:00
updated: 2020-06-09 20:03:36
description: 从下载 TeX Live 2020 的安装镜像开始，在 Windows 上安装并测试四款编辑器。
categories: skill
tags:
  - TeX
comments: false
series: TeX 技巧
topic: 安装 TeX Live 2020
cover: /assets/covers/tex.svg
historical: true
---

## TeXLive 2020 下载与安装

该软件最新发布时间是在前天4月10号，我就将旧版本卸载了，找到`C:\texlive\2019\tlpkg\installer\uninst.bat`然后双击执行即可，并将其环境变量移出，用起开始我们2020版本的下载与安装，`整个流程大概就是1个小时不到ok`。

<!-- more -->

#### 下载

1. 选择一个国内源，这里我用的是腾讯云，地址贴下：
   `https://mirrors.cloud.tencent.com/CTAN/systems/texlive/Images/texlive2020.iso`

2. 利用迅雷下载神器，将其上面地址复制到该软件，最高时速可达到15-20M/s.

   ![安装镜像下载进度](/images/TeX-skill-0/tex0-1.png)

3. 然后等待大概10分钟左右即可下载完全。

#### 安装

1. 点击texlive2020.iso，如果是win10系统，双击打开即可；如果是`win7`系统的话，使用软件`WinCDEEmu`挂载，然后双击打开其中的`install-tl-windows.bat`，不过按以往版本的镜像文件里面是有`install-tl-windows.bat`和`install-tl-advanced.bat`这两个脚本，双击其中任何一个都可以在`Windows`上自动安装。

![镜像中的安装脚本](/images/TeX-skill-0/tex0-2.png)

2. 可修改安装路径，一般默认`C`盘，如果你空间不够可考虑其它盘，其它设置可点击左下角 `Advanced`.
 ![启动安装程序](/images/TeX-skill-0/tex0-3.png)

![安装路径与选项](/images/TeX-skill-0/tex0-4.png)

3. 等待半个小时的过程…...

   ![TeX Live 安装进度](/images/TeX-skill-0/tex0-5.png)

4. 安装完整

![安装完成](/images/TeX-skill-0/tex0-6.png)

#### 不同编辑器测试

1. TeXstudio

   ![TeXstudio 编译测试](/images/TeX-skill-0/tex0-7.png)

2. TeXworks

![TeXworks 编译测试](/images/TeX-skill-0/tex0-8.png)

3. Sublime Text

![Sublime Text 编辑窗口](/images/TeX-skill-0/tex0-9.png)

4. WinEdt 10.3

   ![WinEdt 编译测试](/images/TeX-skill-0/tex0-10.png)

根据自己的测试，本人给大家推荐WinEdt 10.3+SumatraPDF配置哦，下面会给大家详细介绍，如何配置。
