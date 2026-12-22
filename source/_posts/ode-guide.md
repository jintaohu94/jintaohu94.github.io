---
title: 常微分方程数值解 · 总目录
date: 2026-11-15 07:59:59
permalink: /2026/12/21/ode-guide/
updated: 2026-12-21 23:37:45
description: 从 Euler 法的第一步出发，串联 17 篇理论笔记和 10 组 MATLAB、Python 对照实验，按方法查找公式推导、例题、程序与数据。
categories: Note
tags:
  - ODE
  - MATLAB
  - python
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 0.5
cover: /images/ode/theory/guide/cover.svg
course_intro: true
---

对同一个初值问题，步长都取 0.1，显式 Euler 法算出的第一步是 0，后退 Euler 法却算出 0.01。哪一个更接近真解？从这个问题出发，可以对照公式、程序和误差表，看看每一步近似怎样影响最后的结果。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[三个系列的入口](#从哪一篇开始) [按实验查理论](#按实验查理论) [按理论查实验](#按理论查实验) [程序与数据](#程序与数据)

</nav>

## 从哪一篇开始

这篇导读是三个系列的共同起点。正文共 37 篇，包含 17 篇理论笔记、10 篇 MATLAB 实验和 10 篇 Python 实验。两种语言的实验编号相同，理论笔记单独编号。

<div class="ode-map ode-start">

| 系列 | 从第一篇开始 | 详细目录 |
|---|---|---|
| 方法与理论 | [常微分方程初值问题与数值解法](/2026/12/22/ode-theory-01/) | [理论目录](/notes/ode/theory/) |
| MATLAB 编程与实验 | [Euler 方法与梯形公式（MATLAB）](/2026/12/21/ode-matlab-01/) | [实验目录](/notes/ode/) |
| Python 编程与实验 | [Euler 方法与梯形公式（Python）](/2026/12/21/ode-python-01/) | [实验目录](/notes/ode/) |

</div>

想先动手，可以任选一种语言做实验 01，算出四种方法的第一步。想先看推导，可以从理论 01 的积分方程读起，再看理论 02 怎样用矩形面积近似积分。

## 同一个初值问题的第一步

考虑贯穿本系列的线性初值问题

$$
\begin{cases}
u'(t)=t^2+t-u(t), & 0\leqslant t\leqslant 1,\\
u(0)=0.
\end{cases}
$$

记 $f(t,u)=t^2+t-u$，取步长 $h=0.1$。显式 Euler 法取左端点的斜率，初始斜率恰好是零，所以

$$
u_1=u_0+h f(0,u_0)=0.
$$

后退 Euler 法取右端点的斜率，此时 $u_1$ 也出现在等式右侧。移项得到

$$
u_1=0.1(0.1^2+0.1-u_1),\qquad 1.1u_1=0.011.
$$

因此后退 Euler 法给出 $u_1=0.01$。由积分因子法求得真解 $u(t)=t^2-t+1-e^{-t}$，于是

$$
u(0.1)=0.91-e^{-0.1}\approx 0.00516258.
$$

两种近似值分居真解两侧。显式 Euler 法的绝对误差约为 $0.00516258$，后退 Euler 法约为 $0.00483742$。在这一步，后退 Euler 法略准一些。

![前五步的显式 Euler 解和后退 Euler 解分居真解两侧](/images/ode/theory/guide/cover.svg)

图中从 $t=0$ 画到 $t=0.5$，横向每格为一步。蓝线是真解，橙色圆点是显式 Euler 解，绿色方块是后退 Euler 解。为什么接下来的几个点仍分居蓝线两侧？

本题 $u''(t)=2-e^{-t}>0$，所以真解的斜率逐渐增大。用左端斜率估计一步的增量会偏小，用右端斜率则会偏大。再看[理论 03 的误差递推式](/2026/12/22/ode-theory-03/)，两种方法把上一步的误差分别乘以 $1-h$ 和 $1/(1+h)$。这里两个因子都为正，原有的偏差和每一步新产生的偏差方向相同。

如果把步长减半，误差也会减半吗？打开实验 02 的 [MATLAB 版](/2026/12/21/ode-matlab-02/) 或 [Python 版](/2026/12/21/ode-python-02/)，比较网格份数从 10 增至 20 时各列的最大误差。

## 按实验查理论

从实验结果追查原因时，可以先在表中找到实验，再点右侧的理论笔记。例如，做实验 07 时若三阶 Adams 公式只测出二阶，可先看理论 16 中起步误差对整体误差的影响。

<div class="ode-map ode-by-lab">

| 实验 | MATLAB | Python | 相关理论笔记 |
|---|:---:|:---:|---|
| 01 · Euler 方法与梯形公式 | [MATLAB](/2026/12/21/ode-matlab-01/) | [Python](/2026/12/21/ode-python-01/) | [01 初值问题](/2026/12/22/ode-theory-01/) [02 Euler 推导](/2026/12/22/ode-theory-02/) [03 Euler 误差](/2026/12/22/ode-theory-03/) [04 梯形与校正](/2026/12/22/ode-theory-04/) [06 二阶 RK](/2026/12/22/ode-theory-06/) |
| 02 · 网格加密与收敛阶估计 | [MATLAB](/2026/12/21/ode-matlab-02/) | [Python](/2026/12/21/ode-python-02/) | [03 Euler 误差](/2026/12/22/ode-theory-03/) [04 梯形与校正](/2026/12/22/ode-theory-04/) [05 单步法误差](/2026/12/22/ode-theory-05/) [12 相容与收敛](/2026/12/22/ode-theory-12/) |
| 03 · 经典四阶 Runge-Kutta 方法 | [MATLAB](/2026/12/21/ode-matlab-03/) | [Python](/2026/12/21/ode-python-03/) | [06 二阶 RK](/2026/12/22/ode-theory-06/) [07 三阶与四阶 RK](/2026/12/22/ode-theory-07/) [12 相容与收敛](/2026/12/22/ode-theory-12/) |
| 04 · 用 Newton 迭代求解非线性初值问题 | [MATLAB](/2026/12/21/ode-matlab-04/) | [Python](/2026/12/21/ode-python-04/) | [02 Euler 推导](/2026/12/22/ode-theory-02/) [05 单步法误差](/2026/12/22/ode-theory-05/) |
| 05 · 两级 Gauss 隐式 Runge-Kutta 方法 | [MATLAB](/2026/12/21/ode-matlab-05/) | [Python](/2026/12/21/ode-python-05/) | [08 Butcher 表与 Gauss](/2026/12/22/ode-theory-08/) |
| 06 · Adams 外插法与内插法 | [MATLAB](/2026/12/21/ode-matlab-06/) | [Python](/2026/12/21/ode-python-06/) | [09 多步法推导](/2026/12/22/ode-theory-09/) [10 多步公式](/2026/12/22/ode-theory-10/) [16 零稳定与收敛](/2026/12/22/ode-theory-16/) [17 阶与误差常数](/2026/12/22/ode-theory-17/) |
| 07 · 起步误差与 Adams 方法的收敛阶 | [MATLAB](/2026/12/21/ode-matlab-07/) | [Python](/2026/12/21/ode-python-07/) | [09 多步法推导](/2026/12/22/ode-theory-09/) [10 多步公式](/2026/12/22/ode-theory-10/) [15 根条件](/2026/12/22/ode-theory-15/) [16 零稳定与收敛](/2026/12/22/ode-theory-16/) |
| 08 · Adams 预估校正法的误差 | [MATLAB](/2026/12/21/ode-matlab-08/) | [Python](/2026/12/21/ode-python-08/) | [11 预估校正](/2026/12/22/ode-theory-11/) [17 阶与误差常数](/2026/12/22/ode-theory-17/) |
| 09 · 六种单步法的绝对稳定域 | [MATLAB](/2026/12/21/ode-matlab-09/) | [Python](/2026/12/21/ode-python-09/) | [13 绝对稳定性](/2026/12/22/ode-theory-13/) [14 单步法稳定域](/2026/12/22/ode-theory-14/) |
| 10 · 步长的选择与数值稳定性 | [MATLAB](/2026/12/21/ode-matlab-10/) | [Python](/2026/12/21/ode-python-10/) | [13 绝对稳定性](/2026/12/22/ode-theory-13/) [14 单步法稳定域](/2026/12/22/ode-theory-14/) |

</div>

## 按理论查实验

左栏按课程顺序列出 17 篇笔记。读完一节后，在同一行选择 MATLAB 或 Python，就能用相同的算例检验公式。

<div class="ode-map ode-by-topic">

| 方法与理论 | MATLAB 编程与实验 | Python 编程与实验 |
|---|---|---|
| [01 · 常微分方程初值问题与数值解法](/2026/12/22/ode-theory-01/) | [01 Euler 与梯形](/2026/12/21/ode-matlab-01/) | [01 Euler 与梯形](/2026/12/21/ode-python-01/) |
| [02 · Euler 方法及其推导](/2026/12/22/ode-theory-02/) | [01 Euler 与梯形](/2026/12/21/ode-matlab-01/) [04 Newton 迭代](/2026/12/21/ode-matlab-04/) | [01 Euler 与梯形](/2026/12/21/ode-python-01/) [04 Newton 迭代](/2026/12/21/ode-python-04/) |
| [03 · Euler 方法的误差分析](/2026/12/22/ode-theory-03/) | [01 Euler 与梯形](/2026/12/21/ode-matlab-01/) [02 网格加密](/2026/12/21/ode-matlab-02/) | [01 Euler 与梯形](/2026/12/21/ode-python-01/) [02 网格加密](/2026/12/21/ode-python-02/) |
| [04 · 梯形公式与改进 Euler 方法](/2026/12/22/ode-theory-04/) | [01 Euler 与梯形](/2026/12/21/ode-matlab-01/) [02 网格加密](/2026/12/21/ode-matlab-02/) | [01 Euler 与梯形](/2026/12/21/ode-python-01/) [02 网格加密](/2026/12/21/ode-python-02/) |
| [05 · 一般单步法及其误差估计](/2026/12/22/ode-theory-05/) | [02 网格加密](/2026/12/21/ode-matlab-02/) [04 Newton 迭代](/2026/12/21/ode-matlab-04/) | [02 网格加密](/2026/12/21/ode-python-02/) [04 Newton 迭代](/2026/12/21/ode-python-04/) |
| [06 · Runge-Kutta 方法的基本思想与二阶公式](/2026/12/22/ode-theory-06/) | [01 Euler 与梯形](/2026/12/21/ode-matlab-01/) [03 经典 RK4](/2026/12/21/ode-matlab-03/) | [01 Euler 与梯形](/2026/12/21/ode-python-01/) [03 经典 RK4](/2026/12/21/ode-python-03/) |
| [07 · 三阶与四阶 Runge-Kutta 方法](/2026/12/22/ode-theory-07/) | [03 经典 RK4](/2026/12/21/ode-matlab-03/) | [03 经典 RK4](/2026/12/21/ode-python-03/) |
| [08 · 一般 Runge-Kutta 方法与 Butcher 表](/2026/12/22/ode-theory-08/) | [05 两级 Gauss](/2026/12/21/ode-matlab-05/) | [05 两级 Gauss](/2026/12/21/ode-python-05/) |
| [09 · 线性多步法的一般形式与公式推导](/2026/12/22/ode-theory-09/) | [06 Adams 公式](/2026/12/21/ode-matlab-06/) [07 起步误差](/2026/12/21/ode-matlab-07/) | [06 Adams 公式](/2026/12/21/ode-python-06/) [07 起步误差](/2026/12/21/ode-python-07/) |
| [10 · 常用的线性多步公式](/2026/12/22/ode-theory-10/) | [06 Adams 公式](/2026/12/21/ode-matlab-06/) [07 起步误差](/2026/12/21/ode-matlab-07/) | [06 Adams 公式](/2026/12/21/ode-python-06/) [07 起步误差](/2026/12/21/ode-python-07/) |
| [11 · 预估校正方法](/2026/12/22/ode-theory-11/) | [08 预估校正](/2026/12/21/ode-matlab-08/) | [08 预估校正](/2026/12/21/ode-python-08/) |
| [12 · 单步法的相容性与收敛性](/2026/12/22/ode-theory-12/) | [02 网格加密](/2026/12/21/ode-matlab-02/) [03 经典 RK4](/2026/12/21/ode-matlab-03/) | [02 网格加密](/2026/12/21/ode-python-02/) [03 经典 RK4](/2026/12/21/ode-python-03/) |
| [13 · 数值方法的绝对稳定性](/2026/12/22/ode-theory-13/) | [09 稳定域](/2026/12/21/ode-matlab-09/) [10 步长选择](/2026/12/21/ode-matlab-10/) | [09 稳定域](/2026/12/21/ode-python-09/) [10 步长选择](/2026/12/21/ode-python-10/) |
| [14 · 常用单步法的稳定性分析](/2026/12/22/ode-theory-14/) | [09 稳定域](/2026/12/21/ode-matlab-09/) [10 步长选择](/2026/12/21/ode-matlab-10/) | [09 稳定域](/2026/12/21/ode-python-09/) [10 步长选择](/2026/12/21/ode-python-10/) |
| [15 · 常系数差分方程与根条件](/2026/12/22/ode-theory-15/) | [07 起步误差](/2026/12/21/ode-matlab-07/) | [07 起步误差](/2026/12/21/ode-python-07/) |
| [16 · 线性多步法的相容性、零稳定性与收敛性](/2026/12/22/ode-theory-16/) | [06 Adams 公式](/2026/12/21/ode-matlab-06/) [07 起步误差](/2026/12/21/ode-matlab-07/) | [06 Adams 公式](/2026/12/21/ode-python-06/) [07 起步误差](/2026/12/21/ode-python-07/) |
| [17 · 线性多步法的阶与误差常数](/2026/12/22/ode-theory-17/) | [06 Adams 公式](/2026/12/21/ode-matlab-06/) [08 预估校正](/2026/12/21/ode-matlab-08/) | [06 Adams 公式](/2026/12/21/ode-python-06/) [08 预估校正](/2026/12/21/ode-python-08/) |

</div>

## 程序与数据

两种语言的[运行说明](/notes/ode/#如何运行)列出了单篇实验和批量运行的方法。要重画理论笔记中的插图，可查看[绘图环境与输出位置](/notes/ode/theory/#配图与重绘)。

- **方法与理论**　[绘图程序](/downloads/ode/theory/plot_theory.py)
- **MATLAB**　[完整程序与数据（ZIP）](/downloads/ode/ode-matlab.zip) · [批量运行](/downloads/ode/matlab/run_ode_series.m) · [在线查看程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/matlab)
- **Python**　[完整程序与数据（ZIP）](/downloads/ode/ode-python.zip) · [批量运行](/downloads/ode/python/run_ode_series.py) · [在线查看程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/python)

**读误差图时要注意符号。** 理论笔记取 $e_n=u(t_n)-u_n$，实验里的带符号误差取 $u_n-u(t_n)$。例如第一步显式 Euler 法算得偏低，理论中的 $e_1$ 为正，实验图上的误差为负。两种记法的最大绝对误差相同。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[理论<span>第 01 节</span>](/2026/12/22/ode-theory-01/) [MATLAB 实验 01](/2026/12/21/ode-matlab-01/) [Python 实验 01](/2026/12/21/ode-python-01/)

</nav>
