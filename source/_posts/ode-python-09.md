---
title: 六种单步法的绝对稳定域（Python）
date: 2026-12-03 17:42:19
permalink: /2026/12/21/ode-python-09/
updated: 2026-12-22 07:41:48
description: 在 Python 中构造复平面网格，画出六种方法的绝对稳定域，沿负实轴读出步长限制。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 9
cover: /images/ode/covers/09.svg
---

把常微分方程的数值方法用到试验方程 $u'=\lambda u$ 上，每走一步，数值解都乘以一个因子。用 Python 把这个因子的模不超过 1 的点涂上颜色，就可以在复平面上看出步长受哪些限制。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-09/)

</nav>

## 试验方程与稳定函数

考虑

$$
u'=\lambda u,\qquad u(0)=1,\qquad \lambda\in\mathbb C.
$$

当 $\operatorname{Re}\lambda<0$ 时，真解 $e^{\lambda t}$ 的模随时间衰减。记 $z=h\lambda$，若一种方法给出 $u_{n+1}=R(z)u_n$，从 $u_0$ 出发计算 $n$ 步就得到 $u_n=R(z)^n u_0$。

以显式 Euler 方法为例，

$$
u_{n+1}=(1+h\lambda)u_n,\qquad R(z)=1+z.
$$

因此 $|R(z)|\leqslant 1$ 等价于 $|z+1|\leqslant1$。稳定域是以 $(-1,0)$ 为圆心、半径为 1 的闭圆盘。这个已知的圆还可以用来检查绘图时横纵比例是否一致。

### 六种方法的稳定函数

| 方法 | $R(z)$ |
|---|---|
| 显式 Euler | $1+z$ |
| 后退 Euler | $1/(1-z)$ |
| 改进 Euler | $1+z+z^2/2$ |
| 梯形公式 | $(1+z/2)/(1-z/2)$ |
| 经典 RK4 | $1+z+z^2/2+z^3/6+z^4/24$ |
| 两级 Gauss | $(1+z/2+z^2/12)/(1-z/2+z^2/12)$ |

本节把边界计入稳定域。$|R(z)|<1$ 时扰动逐步衰减，$|R(z)|=1$ 时扰动的模保持不变。对于本来应当衰减的解，选步长时还要注意这个区别。

## 如何画出稳定域

令 $R(z)=P(z)/Q(z)$。若在整个网格上直接做除法，可能正好碰到分母为零的点。改为计算

$$
F(x,y)=|P(x+\mathrm i y)|-|Q(x+\mathrm i y)|.
$$

在 $Q\ne0$ 的点上，$F\leqslant0$ 是要填色的区域，$F=0$ 给出边界。取 $[-4,4]\times[-4,4]$ 上的 $501\times501$ 个点，网格间距为 $0.016$。

## Python 程序

用 `np.meshgrid` 生成横纵坐标矩阵，`1j` 表示虚数单位。NumPy 数组的 `**` 逐元素求幂。先用 `contourf` 给满足条件的网格点填色，再用 `contour` 画零等值线。

将下列代码保存为 `ex09.py` 并运行。程序输出数值表 `data`，并画出六种方法的绝对稳定域。首列为负实轴上的采样点和原点，随后六列按上表的顺序记录 $|R(z)|$。

[下载完整程序（ode09_stability.py）](/downloads/ode/python/ode09_stability.py) · [下载本节数据（CSV）](/downloads/ode/python/ode09_stability.csv)

```python
import numpy as np
import matplotlib.pyplot as plt


def factors(z, j):
    """返回 R(z) 的分子、分母，z 可以是数组。"""
    one = np.ones_like(z)
    if j == 1:
        return 1+z, one
    if j == 2:
        return one, 1-z
    if j == 3:
        return 1+z+z**2/2, one
    if j == 4:
        return 1+z/2, 1-z/2
    if j == 5:
        return 1+z+z**2/2+z**3/6+z**4/24, one
    if j == 6:
        return 1+z/2+z**2/12, 1-z/2+z**2/12
    raise ValueError('Unknown method.')


z = np.array([-4, -3, -2.8, -2.75, -2.5, -2, -1, 0])
data = np.empty((len(z), 7))
data[:, 0] = z
for j in range(1, 7):
    P, Q = factors(z, j)
    data[:, j] = np.abs(P/Q)
print(data)

with plt.rc_context({
    'font.family': 'Times New Roman',
}):
    x = np.linspace(-4, 4, 501)
    X, Y = np.meshgrid(x, x)
    Z = X + 1j*Y
    methods = ['Euler', 'Backward Euler', 'Improved Euler', 'Trapezoidal', 'RK4', 'Gauss']
    for j, method in enumerate(methods, 1):
        P, Q = factors(Z, j)
        F = np.abs(P)-np.abs(Q)
        fig = plt.figure(figsize=(35/6, 35/8))
        ticks = np.arange(-4, 5)
        ax = fig.add_axes([0.25, 0.16, 0.54, 0.72])
        ax.tick_params(direction='in', top=True, right=True, labelsize=11)
        ax.set(xticks=ticks, yticks=ticks)
        ax.set_xlabel('Re(z)', fontsize=13)
        ax.set_ylabel('Im(z)', fontsize=13)
        inside = (F <= 0) & (Q != 0)
        ax.contourf(X, Y, inside.astype(float), [0.5, 1.5], colors=['#cce0ff'])
        ax.set_aspect('equal')
        ax.axvline(0, ls=':', color='#898989', lw=0.75)
        ax.axhline(0, ls=':', color='#898989', lw=0.75)
        ax.contour(X, Y, F, [0], colors=['#0000FF'], linewidths=1.15)
        ax.set_title(method, fontsize=14, pad=7)
    plt.show()
```

## 输出结果

### 复平面上的绝对稳定域

浅蓝色表示 $|R(z)|\leqslant1$ 的区域，蓝线表示边界。各图取相同的横纵坐标范围，便于比较。对于无界的稳定域，着色部分还会向图框外延伸。

#### 显式 Euler 方法

![显式 Euler 方法的稳定域是以负一为圆心的单位圆盘](/images/ode/python/09/region-euler.png)

由 $|1+z|\leqslant1$ 可知，稳定域是以 $-1$ 为圆心、半径为 $1$ 的闭圆盘。圆周与实轴交于 $-2$ 和 $0$。

#### 后退 Euler 方法

![后退 Euler 方法的稳定域位于白色开圆盘之外](/images/ode/python/09/region-backward-euler.png)

稳定条件变成 $|1-z|\geqslant1$。图中以 $1$ 为圆心的白色开圆盘被排除，圆周及其外部都属于稳定域。

#### 改进 Euler 方法

![改进 Euler 方法的绝对稳定域](/images/ode/python/09/region-improved-euler.png)

沿实轴观察，稳定区间仍为 $[-2,0]$。沿直线 $\operatorname{Re}(z)=-1$ 观察，边界与这条直线相交于 $-1\pm\sqrt{3}\,\mathrm{i}$，比显式 Euler 方法向上下各伸出一截。

#### 梯形公式

![梯形公式的稳定域覆盖闭左半平面](/images/ode/python/09/region-trapezoidal.png)

梯形公式的稳定条件为 $|1+z/2|\leqslant|1-z/2|$。两边平方并相减，即得 $\operatorname{Re}(z)\leqslant0$，边界恰好是虚轴。

#### 经典四阶 Runge-Kutta 方法

![经典 RK4 的绝对稳定域及其与负实轴的交点](/images/ode/python/09/region-rk4.png)

经典 RK4 的稳定域沿负实轴越过了 $-2$，左端点约为 $-2.785294$。下面用放大因子核对这个交点。

#### 两级 Gauss 方法

![两级 Gauss 方法的稳定域覆盖闭左半平面](/images/ode/python/09/region-gauss.png)

若稳定域包含整个左半平面，就称该方法为 A-稳定的。后退 Euler、梯形公式和两级 Gauss 方法都具有这一性质。

以两级 Gauss 方法为例，记 $P=1+z/2+z^2/12$，$Q=1-z/2+z^2/12$。展开模的平方可得

$$
|Q|^2-|P|^2=-2\operatorname{Re}(z)\left(1+\frac{|z|^2}{12}\right).
$$

因而当 $\operatorname{Re}(z)<0$ 时，$|Q|>|P|$，分母不会为零，且 $|R(z)|<1$。当 $\operatorname{Re}(z)=0$ 时，$|R(z)|=1$。这就解释了两级 Gauss 方法的着色范围。

### 负实轴上的稳定区间

当 $\lambda$ 是负实数时，只需沿实轴观察 $|R(z)|$。下面列出几个采样点上的值。

| $z$ | Euler | 后退 Euler | 改进 Euler | 梯形公式 | RK4 | Gauss |
|---:|---:|---:|---:|---:|---:|---:|
| -4 | 3.00000 | 0.20000 | 5.00000 | 0.33333 | 5.00000 | 0.07692 |
| -3 | 2.00000 | 0.25000 | 2.50000 | 0.20000 | 1.37500 | 0.07692 |
| -2.8 | 1.80000 | 0.26316 | 2.12000 | 0.16667 | 1.02240 | 0.08297 |
| -2.75 | 1.75000 | 0.26667 | 2.03125 | 0.15789 | 0.94808 | 0.08492 |
| -2.5 | 1.50000 | 0.28571 | 1.62500 | 0.11111 | 0.64844 | 0.09774 |
| -2 | 1.00000 | 0.33333 | 1.00000 | 0.00000 | 0.33333 | 0.14286 |
| -1 | 0.00000 | 0.50000 | 0.50000 | 0.33333 | 0.37500 | 0.36842 |
| 0 | 1.00000 | 1.00000 | 1.00000 | 1.00000 | 1.00000 | 1.00000 |

#### 显式方法的步长限制

![显式 Euler、改进 Euler 与经典 RK4 在负实轴上的放大因子模](/images/ode/python/09/axis-explicit.png)

水平虚线标出 $|R(z)|=1$。显式 Euler 和改进 Euler 在负实轴上的稳定区间都是 $[-2,0]$，在复平面上的稳定域形状却不同。

对于经典 RK4，$z=-2.8$ 时 $|R(z)|=1.0224$，$z=-2.75$ 时约为 $0.9481$。在这两点之间，边界点满足

$$
1+\frac z2+\frac{z^2}{6}+\frac{z^3}{24}=0,
$$

这是由 $R(z)=1$ 消去根 $z=0$ 得到的。求得左端点约为 $-2.785294$。因此对 $\lambda=-10$，若要求数值解衰减，经典 RK4 的步长上界约为 $0.278529$（取严格小于上界的步长），显式 Euler 应取 $0<h<0.2$。

#### 隐式方法在负实轴上的表现

![后退 Euler、梯形公式与两级 Gauss 方法在负实轴上的放大因子模](/images/ode/python/09/axis-implicit.png)

对这三种方法，$z<0$ 时的曲线都在 $|R(z)|=1$ 的虚线下方。取 $z=-2$ 时，梯形公式的放大因子恰好为零。换成 $z=-4$，它的模又增大到 $1/3$。因此，即使步长满足稳定性要求，数值解的衰减速度也可能与真解相差很大。

## 配套理论笔记

- [13 · 数值方法的绝对稳定性](/2026/12/22/ode-theory-13/)　由试验方程得到稳定域的边界条件，区分等幅传播与严格衰减。
- [14 · 常用单步法的稳定性分析](/2026/12/22/ode-theory-14/)　逐一核对六种稳定函数，比较复平面上的区域和负实轴截距。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-09/)

</nav>
