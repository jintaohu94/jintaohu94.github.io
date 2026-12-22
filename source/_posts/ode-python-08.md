---
title: Adams 预估校正法的误差（Python）
date: 2026-12-01 17:42:17
permalink: /2026/12/21/ode-python-08/
updated: 2026-12-22 07:41:48
description: 用 Python 实现四阶 Adams 预估校正法，比较校正次数对离散方程求解精度和整体误差的影响。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 8
cover: /images/ode/covers/08.svg
---

用 Adams 外插公式先算一个预估值，再代入内插公式做校正。校正一次、两次、三次，哪一个更接近微分方程的真解？本节用 Python 做两次比较，一次以直接解出的 AM4 数值解为准，另一次以微分方程的真解为准。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-08/)

</nav>

## 四阶 Adams 预估校正公式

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

本节使用四阶公式。先用经典 RK4 求出 $u_1,u_2,u_3$，从 $t_3$ 开始做预估校正。记 $g(t)=t^2+t$，$f_n=g(t_n)-u_n$。

### 预估

四步四阶 Adams-Bashforth 公式使用四个已有的斜率，

$$
X^{(0)}=u_n+\frac h{24}
(55f_n-59f_{n-1}+37f_{n-2}-9f_{n-3}).
$$

### 校正

把三步四阶 Adams-Moulton 公式中已经知道的部分记为

$$
B_n=u_n+\frac h{24}(19f_n-5f_{n-1}+f_{n-2}).
$$

从预估值出发，反复计算

$$
X^{(k+1)}=B_n+\frac{9h}{24}f(t_{n+1},X^{(k)}).
$$

校正 $m$ 次后接受 $u_{n+1}=X^{(m)}$。当 $m=0$ 时直接接受 AB4 的预估值。进入下一个时间步时，要根据各自接受的解更新历史斜率。

### 直接解隐式公式

本例可以把含 $u_{n+1}$ 的项移到左端，得到

$$
u_{n+1}^{\mathrm{AM4}}=
\frac{B_n+(9h/24)g(t_{n+1})}{1+9h/24}.
$$

程序把直接解单独存为一列，用它衡量有限次校正的效果。

## Python 程序

前四列的下标正好是校正次数 $m=0,1,2,3$，`range(0)` 不执行循环。最后一列是直接解。`U[:, 4:5]` 保留列维度，可以一次和前四列作差。

将下列代码保存为 `ex08.py` 并运行。程序输出数值表 `data`，并画出不同校正次数下与 AM4 解的差距。第 1 列为 $N$，随后是五组与真解的误差、四组与直接解的差，最后一列是校正一次的实验阶。

[下载完整程序（ode08_corrector.py）](/downloads/ode/python/ode08_corrector.py) · [下载本节数据（CSV）](/downloads/ode/python/ode08_corrector.csv)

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
    t = np.linspace(0, 1, N+1)
    h = 1/N

    def g(x):
        return x**2 + x

    def f(x, y):
        return g(x)-y

    # 前四列分别校正 0、1、2、3 次，最后一列直接解 AM4
    U = np.zeros((N+1, 5))
    for n in range(3):
        U[n+1, :] = rk_step(f, t[n], U[n, 0], h)
    for n in range(3, N):
        a = f(t[n], U[n])
        b = f(t[n-1], U[n-1])
        c = f(t[n-2], U[n-2])
        d = f(t[n-3], U[n-3])
        pred = U[n] + h*(55*a-59*b+37*c-9*d)/24
        base = U[n] + h*(19*a-5*b+c)/24
        for m in range(4):
            x = pred[m]
            for k in range(m):
                x = base[m] + 9*h*f(t[n+1], x)/24
            U[n+1, m] = x
        U[n+1, 4] = (base[4]+9*h*g(t[n+1])/24)/(1+9*h/24)
    ue = 1-np.exp(-t)+t**2-t
    return t, U, ue


Ns = np.array([8, 16, 32, 64, 128])
E = np.empty((len(Ns), 5))
D = np.empty((len(Ns), 4))
for i, N in enumerate(Ns):
    t, U, ue = solve(N)
    E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
    D[i] = np.max(np.abs(U[:, :4]-U[:, 4:5]), axis=0)
p = np.full(len(Ns), np.nan)
p[1:] = np.log2(E[:-1, 1]/E[1:, 1])
data = np.column_stack((Ns, E, D, p))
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
    ax.tick_params(direction='in', top=True, right=True, labelsize=11)
    ax.set(xticks=[0, 1, 2, 3], yticks=[-14, -12, -10, -8, -6, -4, -2])
    ax.set(xlim=(0, 3), ylim=(-14, -2))
    ax.set_xlabel('Number of corrections', fontsize=13)
    ax.set_ylabel(r'$\log_{10}$ Difference', fontsize=13)
    ax.grid(True, color='#dddddd', lw=0.6)
    ax.plot(range(4), np.log10(D[0]), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(range(4), np.log10(D[1]), '--s', color='#0000FF', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(range(4), np.log10(D[2]), '-.d', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.legend(['N = 8', 'N = 16', 'N = 32'], fancybox=False, framealpha=1, loc='upper right', fontsize=10)
    plt.show()
```

## 输出结果

### 与真解的最大误差

记 $E_m=\max_n|u_n^{(m)}-u(t_n)|$。最后一列 $p_1$ 由校正一次的误差计算。

| $N$ | $E_0$ | $E_1$ | $E_2$ | $E_3$ | AM4 误差 | $p_1$ |
|---:|---:|---:|---:|---:|---:|---:|
| 8 | 2.33697e-05 | 3.48491e-06 | 2.17262e-06 | 2.23400e-06 | 2.23125e-06 | — |
| 16 | 1.73801e-06 | 1.87254e-07 | 1.41074e-07 | 1.42156e-07 | 1.42131e-07 | 4.2181 |
| 32 | 1.15929e-07 | 1.05309e-08 | 9.03163e-09 | 9.04920e-09 | 9.04899e-09 | 4.1523 |
| 64 | 7.45179e-09 | 6.19081e-10 | 5.71513e-10 | 5.71792e-10 | 5.71791e-10 | 4.0884 |
| 128 | 4.71853e-10 | 3.74381e-11 | 3.59421e-11 | 3.59465e-11 | 3.59465e-11 | 4.0476 |

![AB4、校正一次和直接解 AM4 的最大节点误差](/images/ode/python/08/corrector.png)

取 $N=8$，由预估值改为校正一次，最大误差由 $2.34\times10^{-5}$ 降到 $3.48\times10^{-6}$。校正两次约为 $2.17\times10^{-6}$，校正三次反而略增至 $2.23\times10^{-6}$。要解释这个现象，得把第二种误差也算出来。

### 与直接解 AM4 的差

记 $D_m=\max_n|u_n^{(m)}-u_n^{\mathrm{AM4}}|$。这里每一列都独立推进到终点，比较的是完整的数值解序列。选取前三组网格，避免最细网格上接近浮点舍入精度的差值影响读图。

| $N$ | $D_0$ | $D_1$ | $D_2$ | $D_3$ |
|---:|---:|---:|---:|---:|
| 8 | 2.56009e-05 | 1.25366e-06 | 5.86323e-08 | 2.74868e-09 |
| 16 | 1.88015e-06 | 4.51223e-08 | 1.05696e-09 | 2.47727e-11 |
| 32 | 1.24978e-07 | 1.48196e-09 | 1.73644e-11 | 2.03504e-13 |

![校正次数对数值解与直接解 AM4 之间差距的影响](/images/ode/python/08/gap.png)

固定同一个时间步和同一组历史值，设 $X^*$ 为这一组数据对应的隐式解。由 $f(t,X)=g(t)-X$ 直接相减可得

$$
X^{(k+1)}-X^*=-\frac{3h}{8}\left(X^{(k)}-X^*\right).
$$

本节选取的步长都满足 $3h/8<1$。每校正一次，当前迭代误差会换号并缩小，逐步靠近隐式解。由于不同列使用各自的历史值，整组数值解的 $D_m$ 不必严格按同一个比例缩小。

AM4 本身也有离散误差。有限次校正留下的偏差有时恰好抵消一部分离散误差，所以与 AM4 的距离更小，并不保证与真解的距离也更小。若需要提高整体精度，可以先比较减小步长和增加校正次数各自带来的收益。

## 配套理论笔记

- [11 · 预估校正方法](/2026/12/22/ode-theory-11/)　对照校正迭代的收敛条件和八步算例，区分与 AM4 解的差和与真解的差。
- [17 · 线性多步法的阶与误差常数](/2026/12/22/ode-theory-17/)　用特征多项式求误差常数，理解从预估值与校正值之差估计局部误差的依据。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-08/)

</nav>
