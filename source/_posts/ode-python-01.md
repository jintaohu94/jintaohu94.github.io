---
title: Euler 方法与梯形公式（Python）
date: 2026-11-17 17:42:03
permalink: /2026/12/21/ode-python-01/
updated: 2026-12-22 07:41:48
description: 从切线到预估校正，用 Python 实现四种基本方法，比较同一初值问题上的数值解。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 1
cover: /images/ode/covers/01.svg
---

用 Python 求解一个已知真解的常微分方程初值问题。取相同的步长，分别用 Euler 方法、后退 Euler 方法、梯形公式和改进 Euler 方法计算，比较它们在各个节点上的数值解。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-01/)

</nav>

## 常微分方程初值问题

考虑一阶常微分方程初值问题

$$
\begin{cases}
u'(t)=f(t,u), & 0<t\leqslant T,\\
u(0)=u_0.
\end{cases}
$$

> **定义　Lipschitz 条件**
>
> 设 $f$ 连续，并且关于 $u$ 满足 Lipschitz 条件
>
> $$
> |f(t,u_1)-f(t,u_2)|\leqslant L|u_1-u_2|.
> $$

把区间 $[0,T]$ 等分成 $N$ 份，步长为 $h=T/N$，节点为 $t_n=nh$。我们用 $u_n$ 表示 $u(t_n)$ 的近似值，已知 $u_0$，依次计算 $u_1,u_2,\ldots,u_N$。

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

取 $N=10$，即 $h=0.1$。记 $g(t)=t^2+t$，则 $f(t,u)=g(t)-u$。先手算第一步，便于核对程序里的时间下标。

### Euler 方法

用左端点的斜率向前走一步，

$$
u_{n+1}=u_n+h f(t_n,u_n).
$$

这里 $f(0,0)=0$，所以 $u_1=0$。真解在 $t=0$ 处有一条水平切线，沿这条切线前进，第一步还看不出解在增大。

![Euler 方法的数值解与精确解](/images/ode/python/01/Euler1.png)

### 后退 Euler 方法

把斜率换成右端点的斜率，

$$
u_{n+1}=u_n+h f(t_{n+1},u_{n+1}).
$$

将右端的 $-hu_{n+1}$ 移到左端，得到可直接编程的公式

$$
u_{n+1}=\frac{u_n+h g(t_{n+1})}{1+h}.
$$

第一步应当用 $g(0.1)=0.11$，得 $u_1=0.01$。若仍得到零，先检查程序里取的是哪个节点。

![后退 Euler 方法的数值解与精确解](/images/ode/python/01/Euler2.png)

### 梯形公式

取左右两个端点斜率的平均值，

$$
u_{n+1}=u_n+\frac h2\big[f(t_n,u_n)+f(t_{n+1},u_{n+1})\big].
$$

代入本题的 $f$ 并合并同类项，

$$
u_{n+1}=\frac{(2-h)u_n+h[g(t_n)+g(t_{n+1})]}{2+h}.
$$

第一步 $u_1=0.011/2.1\approx 0.00523810$。

![梯形公式的数值解与精确解](/images/ode/python/01/Trapezoidal.png)

### 改进 Euler 方法

先用 Euler 方法预估右端点的解，再用两端斜率的平均值校正，

$$
\begin{aligned}
\bar u_{n+1}&=u_n+h f(t_n,u_n),\\
u_{n+1}&=u_n+\frac h2\big[f(t_n,u_n)+f(t_{n+1},\bar u_{n+1})\big].
\end{aligned}
$$

预估得到 $\bar u_1=0$，校正得到 $u_1=0.0055$。与梯形公式相比，这里右端的斜率在已经算出的预估值处求取，一次校正即可完成这一步。

![改进 Euler 方法的数值解与精确解](/images/ode/python/01/EulerPro.png)

## Python 程序

把四种方法的结果按上面的次序存在矩阵 `U` 的四列，每一行对应一个节点。NumPy 从 0 开始编号，`t[0]` 对应 $t_0$，`U[1, :]` 就是刚才手算的四个数。循环中读取当前行，写入下一行，初值行不会被覆盖。

将下列代码保存为 `ex01.py` 并运行。程序输出数值表 `data`，并画出显式 Euler 方法的解曲线。每行依次为时间、真解、显式 Euler、后退 Euler、梯形公式和改进 Euler 的数值解。

[下载完整程序（ode01_basic.py）](/downloads/ode/python/ode01_basic.py) · [下载本节数据（CSV）](/downloads/ode/python/ode01_basic.csv)

```python
import numpy as np
import matplotlib.pyplot as plt


def solve(N):
    h = 1/N
    t = np.linspace(0, 1, N+1)

    def g(x):
        return x**2 + x

    def f(x, u):
        return g(x) - u

    U = np.zeros((N+1, 4))
    for n in range(N):
        a, b = t[n], t[n+1]
        y = U[n]
        # 依次为显式 Euler、后退 Euler、梯形、改进 Euler
        U[n+1, 0] = y[0] + h*f(a, y[0])
        U[n+1, 1] = (y[1] + h*g(b))/(1+h)
        U[n+1, 2] = ((2-h)*y[2] + h*(g(a)+g(b)))/(2+h)
        k1 = f(a, y[3])
        k2 = f(b, y[3]+h*k1)
        U[n+1, 3] = y[3] + h*(k1+k2)/2
    ue = 1 - np.exp(-t) + t**2 - t
    return t, U, ue


t, U, ue = solve(10)
data = np.column_stack((t, ue, U))
print(data)

x = np.linspace(0, 1, 501)
with plt.rc_context({
    'font.family': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.135, 0.14, 0.8, 0.785])
    ax.tick_params(direction='in', top=True, right=True, labelsize=12)
    ax.set(xticks=[0, 0.2, 0.4, 0.6, 0.8, 1], yticks=[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7])
    ax.set(xlim=(0, 1), ylim=(0, 0.7))
    ax.set_xlabel('t', fontsize=14)
    ax.set_ylabel('u', fontsize=14, rotation=0, labelpad=11, va='center')
    ax.plot(x, 1-np.exp(-x)+x**2-x, '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 0], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], fancybox=False, framealpha=1, loc='upper left', fontsize=11)
    plt.show()
```

## 输出结果

下表选取六个节点。完整的 11 个节点都保存在本节 CSV 中。

| $t$ | 真解 | Euler | 后退 Euler | 梯形公式 | 改进 Euler |
|---:|---:|---:|---:|---:|---:|
| 0.0 | 0.0000000 | 0.0000000 | 0.0000000 | 0.0000000 | 0.0000000 |
| 0.1 | 0.0051626 | 0.0000000 | 0.0100000 | 0.0052381 | 0.0055000 |
| 0.2 | 0.0212692 | 0.0110000 | 0.0309091 | 0.0214059 | 0.0219275 |
| 0.5 | 0.1434693 | 0.1185590 | 0.1669865 | 0.1437224 | 0.1449923 |
| 0.8 | 0.3906710 | 0.3525795 | 0.4268419 | 0.3909709 | 0.3929196 |
| 1.0 | 0.6321206 | 0.5861894 | 0.6759024 | 0.6324275 | 0.6347825 |

前四幅图中，蓝色实线是真解，红色加号是各节点上的数值解。梯形公式和改进 Euler 方法的数值点与真解看起来几乎重合。要分清它们的差别，可以直接画出带符号的误差。

![四种方法在各节点上的带符号误差](/images/ode/python/01/errors.png)

这里取 $u_n-u(t_n)$。曲线在零线上方，说明数值解偏大。在本例的终点，Euler 方法偏低约 $0.04593$，后退 Euler 方法偏高约 $0.04378$。梯形公式和改进 Euler 方法的终点误差分别约为 $0.000307$ 和 $0.002662$。

### 再算一次

把 $N$ 改成 20，比较两次计算在 $t=1$ 处的误差。两次的终点相同，数组长度却不同，所以应取 `U[-1, :]`。下一节把这个比较推广到整个网格。

## 配套理论笔记

- [01 · 常微分方程初值问题与数值解法](/2026/12/22/ode-theory-01/)　用积分因子求出本实验的真解，核对曲线的初值。
- [02 · Euler 方法及其推导](/2026/12/22/ode-theory-02/)　从左、右矩形公式推导显式 Euler 和后退 Euler 的递推式。
- [03 · Euler 方法的误差分析](/2026/12/22/ode-theory-03/)　根据局部残差的符号，解释两种 Euler 方法的数值点为何落在真解两侧。
- [04 · 梯形公式与改进 Euler 方法](/2026/12/22/ode-theory-04/)　对照隐式梯形公式与一次预估校正，找出两种二阶方法的差别。
- [06 · Runge-Kutta 方法的基本思想与二阶公式](/2026/12/22/ode-theory-06/)　把改进 Euler 法写成两级 Runge-Kutta 公式，核对两个斜率的权重。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-01/)

</nav>
