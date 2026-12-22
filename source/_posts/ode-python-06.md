---
title: Adams 外插法与内插法（Python）
date: 2026-11-27 17:42:13
permalink: /2026/12/21/ode-python-06/
updated: 2026-12-22 07:41:48
description: 用 Python 实现三步 Adams 外插法和二步 Adams 内插法，比较两种三阶公式的误差。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 6
cover: /images/ode/covers/06.svg
---

已知前几个节点上的函数值和斜率，能否直接用这些信息向前走一步？下面用 Python 实现 Adams 外插法与内插法。两种公式都能达到三阶精度，所需的历史信息和每一步的算法有所不同。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-06/)

</nav>

## 线性初值问题

考虑初值问题

$$
\begin{cases}
u'(t)=t^2+t-u, & 0\leqslant t\leqslant 1,\\
u(0)=0.
\end{cases}
$$

方程的真解为

$$
u(t)=1-e^{-t}+t^2-t.
$$

令 $g(t)=t^2+t$，$f_n=f(t_n,u_n)=g(t_n)-u_n$。从积分关系出发，

$$
u(t_{n+1})=u(t_n)+\int_{t_n}^{t_{n+1}}f(t,u(t))\,\mathrm dt.
$$

用三个节点上的斜率构造二次插值多项式，再对多项式积分。选择不同的三个节点，就得到不同的 Adams 公式。

### 三步 Adams 外插法

使用 $t_n,t_{n-1},t_{n-2}$ 上的斜率，在它们的右侧估计积分，得到三步三阶 Adams-Bashforth 公式，简称 AB3。

$$
u_{n+1}=u_n+\frac h{12}(23f_n-16f_{n-1}+5f_{n-2}).
$$

最远要用到 $t_{n-2}$，因此从 $u_0,u_1,u_2$ 开始，第一次用上式算出 $u_3$。右端全是已知量。

### 二步 Adams 内插法

把三个节点改为 $t_{n+1},t_n,t_{n-1}$，得到二步三阶 Adams-Moulton 公式。本文简记为 AM3，其中数字 3 表示精度阶。

$$
u_{n+1}=u_n+\frac h{12}(5f_{n+1}+8f_n-f_{n-1}).
$$

这里 $f_{n+1}=g(t_{n+1})-u_{n+1}$。将未知项移到左端，可以直接算出

$$
u_{n+1}=\frac{12u_n+h[5g(t_{n+1})+8f_n-f_{n-1}]}{12+5h}.
$$

有一个简单的符号检查。若所有节点的斜率都为 1，两组系数之和分别为 $23-16+5=12$ 和 $5+8-1=12$，一步的增量都应为 $h$。

## 起步值与程序下标

AB3 需要额外给出 $u_1,u_2$，AM3 只需额外给出 $u_1$。为了从同一点开始比较，两列都用 RK4 求出 $u_1,u_2$，然后从 $t_2$ 走向 $t_3$。

| 数学记号 | 程序里第一次使用的位置 | 含义 |
|---|---|---|
| $u_0$ | `U[0]` | 已给的初值 |
| $u_1,u_2$ | `U[1:3]` | 两步 RK4 得到的值 |
| $u_3$ | `U[3]` | Adams 公式给出的第一个值 |

## Python 程序

`fn` 和 `fm` 是长度为 2 的数组。切片 `U[n]` 一次给出当前时刻的两种解。`range(2, N)` 的最后一个下标为 $N-1$，恰好写入 `U[N]`。

将下列代码保存为 `ex06.py` 并运行。程序输出数值表 `data`，并画出两种 Adams 方法的带符号误差。每行先列出 $N$，再依次列出 AB3 与 AM3 的最大误差和两种方法各自的实验阶。

[下载完整程序（ode06_adams.py）](/downloads/ode/python/ode06_adams.py) · [下载本节数据（CSV）](/downloads/ode/python/ode06_adams.csv)

```python
import numpy as np
import matplotlib.pyplot as plt


def rk_step(f, t, y, h):
    k1 = f(t, y)
    k2 = f(t + h/2, y + h*k1/2)
    k3 = f(t + h/2, y + h*k2/2)
    k4 = f(t + h, y + h*k3)
    return y + h*(k1 + 2*k2 + 2*k3 + k4)/6


def solve(N):
    h = 1/N
    t = np.linspace(0, 1, N+1)
    U = np.zeros((N+1, 2))


    def g(x):
        return x**2 + x

    def f(x, y):
        return g(x)-y

    # 两列共用两个 RK4 起步值
    for n in range(2):
        U[n+1, :] = rk_step(f, t[n], U[n, 0], h)
    for n in range(2, N):
        fn = f(t[n], U[n])
        fm = f(t[n-1], U[n-1])
        fmm = f(t[n-2], U[n-2, 0])
        U[n+1, 0] = U[n, 0]+h*(23*fn[0]-16*fm[0]+5*fmm)/12
        U[n+1, 1] = (12*U[n, 1]+h*(5*g(t[n+1])+8*fn[1]-fm[1]))/(12+5*h)
    ue = 1-np.exp(-t)+t**2-t
    return t, U, ue


Ns = np.array([10, 20, 40, 80, 160, 320])
E = np.empty((len(Ns), 2))
for i, N in enumerate(Ns):
    t, U, ue = solve(N)
    E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
p = np.full_like(E, np.nan)
p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
data = np.column_stack((Ns, E, p))
print(data)

t, U, ue = solve(10)
with plt.rc_context({
    'font.family': 'Times New Roman',
    'mathtext.fontset': 'custom', 'mathtext.default': 'regular',
    'mathtext.rm': 'Times New Roman', 'mathtext.it': 'Times New Roman:italic',
    'mathtext.bf': 'Times New Roman:bold', 'mathtext.cal': 'Times New Roman',
    'mathtext.sf': 'Times New Roman', 'mathtext.tt': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.15, 0.155, 0.79, 0.77])
    ax.tick_params(direction='in', top=True, right=True, labelsize=11)
    ax.set(xticks=[0, 0.2, 0.4, 0.6, 0.8, 1], yticks=[-2, 0, 2, 4, 6, 8, 10, 12, 14])
    ax.set(xlim=(0, 1), ylim=(-2, 14))
    ax.set_xlabel('t', fontsize=13)
    ax.set_ylabel('$10^5 (u_n-u(t_n))$', fontsize=13)
    ax.grid(True, color='#dddddd', lw=0.6)
    ax.plot(t, 1e5*(U[:, 0]-ue), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(t, 1e5*(U[:, 1]-ue), '--s', color='#0000FF', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.legend(['AB3', 'AM3'], fancybox=False, framealpha=1, loc='upper left', fontsize=10)
    plt.show()
```

## 输出结果

### 数值解与精确解

![AB3 与 AM3 的数值解和精确解](/images/ode/python/06/adams.png)

两列的起步值完全相同，后续数值点也很接近。将误差放大 $10^5$ 倍，就可以看清两列从哪里开始分开。

![AB3 与 AM3 的带符号误差](/images/ode/python/06/differences.png)

在 $h=0.1$ 时，前两个非零节点由 RK4 计算。从 $t=0.3$ 开始，AB3 的解逐渐偏高，AM3 的解略微偏低。

### 误差与收敛阶

| $N$ | AB3 误差 | AM3 误差 | AB3 阶 | AM3 阶 |
|---:|---:|---:|---:|---:|
| 10 | 1.23078e-04 | 1.26255e-05 | — | — |
| 20 | 1.63821e-05 | 1.75367e-06 | 2.9094 | 2.8479 |
| 40 | 2.10359e-06 | 2.29546e-07 | 2.9612 | 2.9335 |
| 80 | 2.66254e-07 | 2.93213e-08 | 2.9820 | 2.9688 |
| 160 | 3.34829e-08 | 3.70389e-09 | 2.9913 | 2.9848 |
| 320 | 4.19776e-09 | 4.65390e-10 | 2.9957 | 2.9925 |

![两种 Adams 公式的最大误差与三阶参考线](/images/ode/python/06/convergence.png)

两条实测曲线都逐渐与斜率为 $-3$ 的虚线平行。对于这个算例，AM3 的最大误差较小。若把同一程序里的两步 RK4 换成 Euler 方法，三阶的趋势还会保留吗？下一节只改动这一处。

## 配套理论笔记

- [09 · 线性多步法的一般形式与公式推导](/2026/12/22/ode-theory-09/)　对照两套下标写法，核对新斜率和历史斜率在程序中的位置。
- [10 · 常用的线性多步公式](/2026/12/22/ode-theory-10/)　对 Lagrange 基函数积分，推导三阶 Adams 外插与内插公式的系数。
- [16 · 线性多步法的相容性、零稳定性与收敛性](/2026/12/22/ode-theory-16/)　检查相容性和根条件，理解起步精度怎样影响整体误差。
- [17 · 线性多步法的阶与误差常数](/2026/12/22/ode-theory-17/)　用二步 Adams 外插公式练习判阶，再用同一方法核对实验中的三阶公式。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-06/)

</nav>
