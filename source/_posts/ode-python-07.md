---
title: 起步误差与 Adams 方法的收敛阶（Python）
date: 2026-11-29 17:42:15
permalink: /2026/12/21/ode-python-07/
updated: 2026-12-22 07:41:48
description: 固定 Adams 公式，只改变起步方法，用 Python 观察三阶公式何时只能得到二阶结果。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 7
cover: /images/ode/covers/07.svg
---

明明用了三阶 Adams 公式，算出来的收敛阶却接近 2。问题出在哪一步？本节用 Python 做一个对照实验，保持网格和 Adams 公式不变，只交换前两个节点的计算方法。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-07/)

</nav>

## 实验设置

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

令 $f_n=t_n^2+t_n-u_n$。从 $n=2$ 开始，一列用三步外插法 AB3，另一列用二步内插法 AM3。

$$
\begin{aligned}
u_{n+1}^{\mathrm{AB}}&=u_n^{\mathrm{AB}}
 +\frac h{12}(23f_n^{\mathrm{AB}}-16f_{n-1}^{\mathrm{AB}}+5f_{n-2}^{\mathrm{AB}}),\\
u_{n+1}^{\mathrm{AM}}&=u_n^{\mathrm{AM}}
 +\frac h{12}(5f_{n+1}^{\mathrm{AM}}+8f_n^{\mathrm{AM}}-f_{n-1}^{\mathrm{AM}}).
\end{aligned}
$$

两次实验都先算 $u_1,u_2$，都在计算 $u_3$ 时第一次使用 Adams 公式。

| 实验 | $u_1,u_2$ 的来源 | 从 $u_3$ 起 |
|---|---|---|
| A | 显式 Euler 连走两步 | AB3、AM3 分别推进 |
| B | 经典 RK4 连走两步 | AB3、AM3 分别推进 |

### 为什么先看第二个起步值

> **定义　起步误差和最大误差**
>
> 定义 $S_N=|u_2-u(2h)|$，并在包含起步点的整个网格上取最大误差 $E_N$。显然 $E_N\geqslant S_N$。

本题从零出发，用 Euler 方法计算得到

$$
u_1=0,\qquad u_2=h(h^2+h)=h^2+h^3.
$$

把真解在原点展开，有

$$
u(2h)=2h^2+\frac43h^3+O(h^4),
\qquad u_2-u(2h)=-h^2-\frac13h^3+O(h^4).
$$

第二个起步值里已经有非零的二阶误差。即使其后的每个节点都算得很准，最大误差也无法绕开这一项。这里固定只走两步，因而 Euler 的起步误差与它在固定长度区间上长期累积的一阶整体误差要分开看。

## Python 程序

分别用 `solve(N, False)` 与 `solve(N, True)` 计算。`np.column_stack((V, W))` 按列拼接四组解。检查第二个起步值时，取下标为 2 的行。

将下列代码保存为 `ex07.py` 并运行。程序输出数值表 `data`，并画出起步方式对最大误差的影响。第 1 列为 $N$，随后是四组最大误差、对应的四组实验阶，最后两列是两种起步算法在 $t_2$ 处的误差。

[下载完整程序（ode07_startup.py）](/downloads/ode/python/ode07_startup.py) · [下载本节数据（CSV）](/downloads/ode/python/ode07_startup.csv)

```python
import numpy as np
import matplotlib.pyplot as plt


def rk_step(f, t, y, h):
    k1 = f(t, y)
    k2 = f(t + h/2, y + h*k1/2)
    k3 = f(t + h/2, y + h*k2/2)
    k4 = f(t + h, y + h*k3)
    return y + h*(k1 + 2*k2 + 2*k3 + k4)/6


def solve(N, use_rk4):
    h = 1/N
    t = np.linspace(0, 1, N+1)
    U = np.zeros((N+1, 2))


    def g(x):
        return x**2 + x

    def f(x, y):
        return g(x)-y

    # 固定起步区间，切换求前两个值的方法
    for n in range(2):
        if use_rk4:
            U[n+1, :] = rk_step(f, t[n], U[n, 0], h)
        else:
            U[n+1, :] = U[n, 0]+h*f(t[n], U[n, 0])
    for n in range(2, N):
        fn = f(t[n], U[n])
        fm = f(t[n-1], U[n-1])
        fmm = f(t[n-2], U[n-2, 0])
        U[n+1, 0] = U[n, 0]+h*(23*fn[0]-16*fm[0]+5*fmm)/12
        U[n+1, 1] = (12*U[n, 1]+h*(5*g(t[n+1])+8*fn[1]-fm[1]))/(12+5*h)
    ue = 1-np.exp(-t)+t**2-t
    return t, U, ue


Ns = np.array([10, 20, 40, 80, 160, 320])
E = np.empty((len(Ns), 4))
S = np.empty((len(Ns), 2))
for i, N in enumerate(Ns):
    t, V, ue = solve(N, False)
    _, W, _ = solve(N, True)
    E[i] = np.max(np.abs(np.column_stack((V, W))-ue[:, None]), axis=0)
    S[i] = np.abs(np.array([V[2, 0], W[2, 0]])-ue[2])
p = np.full_like(E, np.nan)
p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
data = np.column_stack((Ns, E, p, S))
print(data)

with plt.rc_context({
    'font.family': 'Times New Roman',
    'mathtext.fontset': 'custom', 'mathtext.default': 'regular',
    'mathtext.rm': 'Times New Roman', 'mathtext.it': 'Times New Roman:italic',
    'mathtext.bf': 'Times New Roman:bold', 'mathtext.cal': 'Times New Roman',
    'mathtext.sf': 'Times New Roman', 'mathtext.tt': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.15, 0.155, 0.79, 0.77])
    ax.tick_params(direction='in', top=True, right=True, labelsize=10.5)
    ax.set(xticks=[1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], yticks=[-10, -9, -8, -7, -6, -5, -4, -3, -2, -1])
    ax.set(xlim=(1, 2.8), ylim=(-10, -1))
    ax.set_xlabel(r'$\log_{10} N$', fontsize=12.5)
    ax.set_ylabel(r'$\log_{10} E_N$', fontsize=12.5)
    ax.grid(True, color='#dddddd', lw=0.6)
    ax.plot(np.log10(Ns), np.log10(E[:, 0]), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 1]), '--+', color='#0000FF', lw=1,
            ms=3.8, mew=1, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 2]), '-.s', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 3]), ':d', color='#783C9C', lw=1.35,
            mfc='white', ms=5.5, mew=1.35, clip_on=False)
    ax.legend(['AB3, Euler start', 'AM3, Euler start', 'AB3, RK4 start', 'AM3, RK4 start'], fancybox=False, framealpha=1, loc='lower left', fontsize=9.5)
    plt.show()
```

## 输出结果

### 最大误差与起步误差

表头括号内标明起步算法。第二列只测量 Euler 起步在 $t_2$ 处的偏差，右边四列取全网格的最大绝对误差。

| $N$ | Euler 起步 $S_N$ | AB3（Euler） | AM3（Euler） | AB3（RK4） | AM3（RK4） |
|---:|---:|---:|---:|---:|---:|
| 10 | 1.02692e-02 | 1.02692e-02 | 1.02692e-02 | 1.23078e-04 | 1.26255e-05 |
| 20 | 2.53758e-03 | 2.53758e-03 | 2.53758e-03 | 1.63821e-05 | 1.75367e-06 |
| 40 | 6.29950e-04 | 6.29950e-04 | 6.29950e-04 | 2.10359e-06 | 2.29546e-07 |
| 80 | 1.56885e-04 | 1.56885e-04 | 1.56885e-04 | 2.66254e-07 | 2.93213e-08 |
| 160 | 3.91429e-05 | 3.91429e-05 | 3.91429e-05 | 3.34829e-08 | 3.70389e-09 |
| 320 | 9.77573e-06 | 9.77573e-06 | 9.77573e-06 | 4.19776e-09 | 4.65390e-10 |

![Euler 起步与 RK4 起步时两种 Adams 公式的最大误差](/images/ode/python/07/startup.png)

两条 Euler 起步曲线在图上重合。看表中前三列误差可知，在这组网格上，两种方法的最大误差都出现在第二个起步点。后续两种公式给出的数值解仍有区别。

### 沿时间方向看误差

取 $N=20$，记 $e_n=u_n-u(t_n)$。两幅图中的竖虚线都标在 $t_2=0.1$，这是起步阶段结束、开始用 Adams 公式递推的位置。

#### 用 Euler 方法起步

![Euler 起步后 AB3 与 AM3 的误差随时间变化](/images/ode/python/07/history-euler.png)

纵轴画的是 $10^3 e_n$。在竖虚线处，两条曲线都已偏离真解约 $2.54\times10^{-3}$。此后误差逐渐减小，最大误差出现在起步阶段。

#### 用 RK4 起步

![RK4 起步后 AB3 与 AM3 的误差随时间变化](/images/ode/python/07/history-rk4.png)

这里的纵轴换成了 $10^6 e_n$。同一位置的起步误差只有约 $7.79\times10^{-9}$。从下一步开始，两条曲线逐渐分开，便能看出 AB3 与 AM3 各自的离散误差。

### 实验收敛阶

| $N$ | AB3（Euler） | AM3（Euler） | AB3（RK4） | AM3（RK4） |
|---:|---:|---:|---:|---:|
| 10 | — | — | — | — |
| 20 | 2.0168 | 2.0168 | 2.9094 | 2.8479 |
| 40 | 2.0101 | 2.0101 | 2.9612 | 2.9335 |
| 80 | 2.0055 | 2.0055 | 2.9820 | 2.9688 |
| 160 | 2.0029 | 2.0029 | 2.9913 | 2.9848 |
| 320 | 2.0015 | 2.0015 | 2.9957 | 2.9925 |

对这两个三阶方法，若想保留三阶整体精度，起步值至少要达到 $O(h^3)$ 的精度。本例用 RK4 从精确初值走固定两步，起步误差为 $O(h^5)$，足以满足要求。

### 还可以怎样验证

在起步阶段直接填入 $u(h)$ 和 $u(2h)$ 的真值，再运行一次。若结果与 RK4 起步相近，就进一步说明原先观察到的二阶主要来自起步阶段。对于不知道真解的实际问题，仍需选用精度足够的起步算法。

## 配套理论笔记

- [09 · 线性多步法的一般形式与公式推导](/2026/12/22/ode-theory-09/)　根据公式跨越的网格点，确定需要预先计算几个起步值。
- [10 · 常用的线性多步公式](/2026/12/22/ode-theory-10/)　核对三阶 Adams 公式所用的历史斜率，区分步数和精度阶数。
- [15 · 常系数差分方程与根条件](/2026/12/22/ode-theory-15/)　用特征根判断起步扰动在齐次递推中是否保持有界。
- [16 · 线性多步法的相容性、零稳定性与收敛性](/2026/12/22/ode-theory-16/)　把起步误差和局部截断误差分别代入收敛定理，解释三阶公式为何可能只测出二阶。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-07/)

</nav>
