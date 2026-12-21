---
title: 常微分方程数值解 · 方法与理论
layout: page
date: 2026-12-22 07:41:48
updated: 2026-12-22 07:41:48
description: 分六部分阅读 17 篇常微分方程数值解理论笔记，按例题查找配套实验，下载插图绘制程序。
---

[全部课程](/notes/) · [常微分方程总目录](/2026/12/21/ode-guide/) · [实验目录](/notes/ode/)

从 Euler 折线出发，先推导数值公式，再用局部误差、收敛性和稳定性判断这些公式在什么条件下可靠。全系列分六部分，共 17 节。每节末尾都附有对应的 MATLAB 与 Python 实验。

[从第一节开始](/2026/12/22/ode-theory-01/) · [记号约定](#记号与读图约定) · [配套实验](#从例题查找配套实验) · [绘图程序](#配图与重绘)

## 第一部分　一阶常微分方程初值问题

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 01 | [常微分方程初值问题与数值解法](/2026/12/22/ode-theory-01/) | 适定性、积分形式与离散化 |
| 02 | [Euler 方法及其推导](/2026/12/22/ode-theory-02/) | 切线、矩形公式与差商 |
| 03 | [Euler 方法的误差分析](/2026/12/22/ode-theory-03/) | 局部残差、一步误差与整体误差 |

</div>

## 第二部分　改进 Euler 方法与一般单步法

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 04 | [梯形公式与改进 Euler 方法](/2026/12/22/ode-theory-04/) | 隐式梯形公式和一次校正 |
| 05 | [一般单步法及其误差估计](/2026/12/22/ode-theory-05/) | 增量函数与误差估计定理 |

</div>

## 第三部分　Runge-Kutta 方法

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 06 | [Runge-Kutta 方法的基本思想与二阶公式](/2026/12/22/ode-theory-06/) | 二阶条件与带参数公式 |
| 07 | [三阶与四阶 Runge-Kutta 方法](/2026/12/22/ode-theory-07/) | 三种三阶公式与经典 RK4 |
| 08 | [一般 Runge-Kutta 方法与 Butcher 表](/2026/12/22/ode-theory-08/) | Butcher 表、配点与两级 Gauss 法 |

</div>

## 第四部分　线性多步法

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 09 | [线性多步法的一般形式与公式推导](/2026/12/22/ode-theory-09/) | 待定系数法与二步 Simpson 公式 |
| 10 | [常用的线性多步公式](/2026/12/22/ode-theory-10/) | Adams、Milne 与 Hamming 公式 |
| 11 | [预估校正方法](/2026/12/22/ode-theory-11/) | 两组预估校正公式与误差估计 |

</div>

## 第五部分　单步法的相容性、收敛性与稳定性

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 12 | [单步法的相容性与收敛性](/2026/12/22/ode-theory-12/) | 相容性与收敛性的双向证明 |
| 13 | [数值方法的绝对稳定性](/2026/12/22/ode-theory-13/) | 试验方程、绝对稳定域与 A-稳定性 |
| 14 | [常用单步法的稳定性分析](/2026/12/22/ode-theory-14/) | 六种单步法的稳定域与实轴区间 |

</div>

## 第六部分　线性多步法的相容性、收敛性与稳定性

<div class="ode-map ode-chapters">

| 节次 | 课程笔记 | 主要内容 |
|:---:|---|---|
| 15 | [常系数差分方程与根条件](/2026/12/22/ode-theory-15/) | 复根、重根、通解与根条件 |
| 16 | [线性多步法的相容性、零稳定性与收敛性](/2026/12/22/ode-theory-16/) | 根条件、起步误差与收敛定理 |
| 17 | [线性多步法的阶与误差常数](/2026/12/22/ode-theory-17/) | 生成函数判阶与误差常数 |

</div>

## 记号与读图约定

一般取等距网格 $t_n=t_0+nh$。$U_n=u(t_n)$ 是真解的节点值，$u_n$ 是数值解，$f_n=f(t_n,u_n)$ 是数值点处的斜率。以下记号适用于单步法，多步法把新节点换为 $n+k$。

| 记号 | 含义 |
|---|---|
| $e_n=U_n-u_n$ | 整体误差。实验中若画的是 $u_n-U_n$，符号相反，绝对值相同 |
| $\ell_{n+1}$ | 从精确点出发走一步，真值与新数值的差 |
| $d_{n+1}$ | 把真解代入差分格式，左端减右端所得的局部残差 |
| $\tau_{n+1}=d_{n+1}/h$ | 除以步长的局部截断误差 |
| $E_N=\max_n\lvert e_n\rvert$ | 将区间分成 $N$ 步时的最大绝对误差 |

判定方法的阶时要注意步长因子。例如 Simpson 二步公式和 Milne 公式的局部残差都是 $O(h^5)$，方法为四阶。稳定域图把 $\lvert R(z)\rvert=1$ 的边界包括在内，要求单次扰动衰减时使用严格不等式。

## 从例题查找配套实验

<div class="ode-map ode-related">

| 实验 | 相关节次 | MATLAB | Python |
|---|---|:---:|:---:|
| Euler 方法与梯形公式 | [01](/2026/12/22/ode-theory-01/) [02](/2026/12/22/ode-theory-02/) [03](/2026/12/22/ode-theory-03/) [04](/2026/12/22/ode-theory-04/) [06](/2026/12/22/ode-theory-06/) | [MATLAB](/2026/12/21/ode-matlab-01/) | [Python](/2026/12/21/ode-python-01/) |
| 网格加密与收敛阶估计 | [03](/2026/12/22/ode-theory-03/) [04](/2026/12/22/ode-theory-04/) [05](/2026/12/22/ode-theory-05/) [12](/2026/12/22/ode-theory-12/) | [MATLAB](/2026/12/21/ode-matlab-02/) | [Python](/2026/12/21/ode-python-02/) |
| 经典四阶 Runge-Kutta 方法 | [06](/2026/12/22/ode-theory-06/) [07](/2026/12/22/ode-theory-07/) [12](/2026/12/22/ode-theory-12/) | [MATLAB](/2026/12/21/ode-matlab-03/) | [Python](/2026/12/21/ode-python-03/) |
| 用 Newton 迭代求解非线性初值问题 | [02](/2026/12/22/ode-theory-02/) [05](/2026/12/22/ode-theory-05/) | [MATLAB](/2026/12/21/ode-matlab-04/) | [Python](/2026/12/21/ode-python-04/) |
| 两级 Gauss 隐式 Runge-Kutta 方法 | [08](/2026/12/22/ode-theory-08/) | [MATLAB](/2026/12/21/ode-matlab-05/) | [Python](/2026/12/21/ode-python-05/) |
| Adams 外插法与内插法 | [09](/2026/12/22/ode-theory-09/) [10](/2026/12/22/ode-theory-10/) [16](/2026/12/22/ode-theory-16/) [17](/2026/12/22/ode-theory-17/) | [MATLAB](/2026/12/21/ode-matlab-06/) | [Python](/2026/12/21/ode-python-06/) |
| 起步误差与 Adams 方法的收敛阶 | [09](/2026/12/22/ode-theory-09/) [10](/2026/12/22/ode-theory-10/) [15](/2026/12/22/ode-theory-15/) [16](/2026/12/22/ode-theory-16/) | [MATLAB](/2026/12/21/ode-matlab-07/) | [Python](/2026/12/21/ode-python-07/) |
| Adams 预估校正法的误差 | [11](/2026/12/22/ode-theory-11/) [17](/2026/12/22/ode-theory-17/) | [MATLAB](/2026/12/21/ode-matlab-08/) | [Python](/2026/12/21/ode-python-08/) |
| 六种单步法的绝对稳定域 | [13](/2026/12/22/ode-theory-13/) [14](/2026/12/22/ode-theory-14/) | [MATLAB](/2026/12/21/ode-matlab-09/) | [Python](/2026/12/21/ode-python-09/) |
| 步长的选择与数值稳定性 | [13](/2026/12/22/ode-theory-13/) [14](/2026/12/22/ode-theory-14/) | [MATLAB](/2026/12/21/ode-matlab-10/) | [Python](/2026/12/21/ode-python-10/) |

</div>

## 配图与重绘

正文插图为 3500 × 2625 像素、600 dpi 的 PNG。坐标轴标签、刻度、图例和注记使用 Times New Roman，数学表达式由 Matplotlib 的 MathText 排版。SVG 封面不含可见文字。

下载[绘图程序（plot_theory.py）](/downloads/ode/theory/plot_theory.py)，在文件所在的目录打开终端。运行前请确认 Python 环境中装有 NumPy、Matplotlib，电脑上装有 Times New Roman 常规体和斜体。第一条命令重绘全部插图，第二条只重绘第 07、14 节。

```sh
python plot_theory.py
python plot_theory.py --only 7 14
```

结果按节次写入脚本旁的 `output/01/` 至 `output/17/` 目录。可用 `--output` 指定其他输出目录。程序在保存前会检查标签的数学定界符、字体和画布边界。

---

[总目录](/2026/12/21/ode-guide/) · [编程与实验目录](/notes/ode/)
