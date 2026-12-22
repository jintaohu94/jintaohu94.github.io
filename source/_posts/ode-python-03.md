---
title: 经典四阶 Runge-Kutta 方法（Python）
date: 2026-11-21 17:42:07
permalink: /2026/12/21/ode-python-03/
updated: 2026-12-22 07:41:48
description: 用 Python 计算四个阶段的斜率，画出节点误差，验证经典 Runge-Kutta 方法的四阶精度。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 3
cover: /images/ode/covers/03.svg
---

改进 Euler 方法在一步内计算了两次斜率。经典四阶 Runge-Kutta 方法又增加了两次，其中两次都在区间中点取值。下面用 Python 算出这四个斜率，再检查数值解能达到怎样的精度。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-03/)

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

记 $f(t,u)=t^2+t-u$。将区间 $[t_n,t_{n+1}]$ 的长度记为 $h$。

### 经典四阶 Runge-Kutta 公式

$$
\begin{aligned}
k_1&=f(t_n,u_n),\\
k_2&=f(t_n+h/2,u_n+hk_1/2),\\
k_3&=f(t_n+h/2,u_n+hk_2/2),\\
k_4&=f(t_n+h,u_n+hk_3),\\
u_{n+1}&=u_n+\frac h6(k_1+2k_2+2k_3+k_4).
\end{aligned}
$$

这里的 $k_i$ 都是斜率。用斜率预测阶段值时要乘步长，最后把加权斜率换成增量时也要乘步长。若程序把 $k_i$ 定义为 $hf$，整组公式要一起改写。

### 手算第一步

取 $h=0.1$，从 $(0,0)$ 出发。第二、第三次计算的时间都是 $0.05$，对应的函数值却不同。

| 阶段 | 时间 | 代入 $f$ 的函数值 | 斜率 |
|---|---:|---:|---:|
| $k_1$ | 0 | 0 | 0 |
| $k_2$ | 0.05 | 0 | 0.0525 |
| $k_3$ | 0.05 | 0.002625 | 0.049875 |
| $k_4$ | 0.10 | 0.0049875 | 0.1050125 |

代回加权公式，得到 $u_1=0.00516270833\ldots$，真解 $u(0.1)=0.00516258196\ldots$。若两次中点斜率完全一样，先看第三个阶段是否用到了第二个阶段的结果。

## Python 程序

将一次推进写成 `rk_step`。这个函数接收右端函数、当前节点、当前解和步长，返回下一个节点的值。以后给 Adams 方法计算起步值时可以直接使用它。

`f` 可以直接作为参数传给 `rk_step`。在循环里，`u[n]` 是当前值，函数返回后才给 `u[n+1]` 赋值，四个阶段共用同一个起点。

将下列代码保存为 `ex03.py` 并运行。程序输出数值表 `data`，并画出经典 RK4 的解曲线。每行依次为网格份数 $N$、最大误差和实验阶。

[下载完整程序（ode03_rk4.py）](/downloads/ode/python/ode03_rk4.py) · [下载本节数据（CSV）](/downloads/ode/python/ode03_rk4.csv)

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

    def f(x, y):
        return x**2 + x - y

    u = np.zeros(N+1)
    for n in range(N):
        u[n+1] = rk_step(f, t[n], u[n], h)
    ue = 1-np.exp(-t)+t**2-t
    return t, u, ue


Ns = np.array([5, 10, 20, 40, 80, 160])
E = np.empty(len(Ns))
for i, N in enumerate(Ns):
    t, u, ue = solve(N)
    E[i] = np.max(np.abs(u-ue), axis=0)
p = np.full_like(E, np.nan)
p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])
data = np.column_stack((Ns, E, p))
print(data)

t, u, ue = solve(10)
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
    ax.plot(t, u, '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], fancybox=False, framealpha=1, loc='upper left', fontsize=11)
    plt.show()
```

## 输出结果

### 数值解与精确解

![经典四阶 Runge-Kutta 方法的数值解与精确解](/images/ode/python/03/rk4.png)

在 $N=10$ 的图上已经很难分辨红色加号与真解的距离。在 $t=1$ 处，真解约为 $0.63212056$，数值解约为 $0.63212161$，二者相差约 $1.05\times10^{-6}$。

### 误差与收敛阶

取 $N=5,10,20,40,80,160$，计算 $E_N=\max_n|u_n-u(t_n)|$，再用相邻两行误差求 $p=\log_2(E_{N/2}/E_N)$。

| $N$ | 最大误差 $E_N$ | 实验阶 $p$ |
|---:|---:|---:|
| 5 | 1.74511e-05 | — |
| 10 | 1.05062e-06 | 4.0540 |
| 20 | 6.44061e-08 | 4.0279 |
| 40 | 3.98604e-09 | 4.0142 |
| 80 | 2.47898e-10 | 4.0071 |
| 160 | 1.54556e-11 | 4.0035 |

![经典 RK4 最大误差与四阶参考线](/images/ode/python/03/convergence.png)

红线给出实测误差，蓝色虚线的斜率为 $-4$。虚线可以上下平移，比较时只看两条线是否平行。由 $N=40$ 加密到 $80$，最大误差缩小约 16 倍，与 $2^4=16$ 一致。

### 和改进 Euler 方法比较

若只计算右端函数调用次数，RK4 走 10 步与改进 Euler 走 20 步都需要 40 次调用。前者的最大误差约为 $1.05\times10^{-6}$，后者约为 $6.51\times10^{-4}$。这个对比使用了同一方程和相同的函数调用次数，便于衡量多算两个阶段是否值得。

## 配套理论笔记

- [06 · Runge-Kutta 方法的基本思想与二阶公式](/2026/12/22/ode-theory-06/)　从两级公式的 Taylor 展开看怎样选择阶段节点和权重。
- [07 · 三阶与四阶 Runge-Kutta 方法](/2026/12/22/ode-theory-07/)　核对第一步的四个斜率，查看经典 RK4 的四阶证明和误差表。
- [12 · 单步法的相容性与收敛性](/2026/12/22/ode-theory-12/)　由单步法收敛定理解释五次局部残差如何给出四阶整体精度。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-03/)

</nav>
