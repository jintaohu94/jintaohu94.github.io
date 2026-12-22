---
title: 步长的选择与数值稳定性（Python）
date: 2026-12-05 17:42:21
permalink: /2026/12/21/ode-python-10/
updated: 2026-12-22 07:41:48
description: 用 Python 求解衰减方程，观察步长变化引起的单调衰减、交替振荡和数值发散。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 10
cover: /images/ode/covers/10.svg
---

真解从 1 开始单调衰减，算出的数值解却可能一正一负，甚至越算越大。下面用 Python 改变步长，把每条数值曲线与它的放大因子对应起来。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-10/)

</nav>

## 一个衰减的初值问题

$$
\begin{cases}
u'=-10u, & 0\leqslant t\leqslant 3,\\
u(0)=1.
\end{cases}
\qquad u(t)=e^{-10t}.
$$

真解每走一步乘以 $e^{-10h}$，这是一个介于 0 与 1 之间的正数。显式 Euler 方法给出的递推关系为

$$
u_{n+1}=(1-10h)u_n,\qquad u_n=(1-10h)^n.
$$

只要看 $R=1-10h$ 的符号和大小，就可以在画图前判断曲线的形状。

| 步长 | 放大因子 | 从 $u_0=1$ 出发的表现 |
|---|---|---|
| $0<h<0.1$ | $0<R<1$ | 保持正值，逐步减小 |
| $h=0.1$ | $R=0$ | 第一步就变为零 |
| $0.1<h<0.2$ | $-1<R<0$ | 正负交替，振幅衰减 |
| $h=0.2$ | $R=-1$ | 在 $1$ 与 $-1$ 之间交替 |
| $h>0.2$ | $R<-1$ | 正负交替，振幅增大 |

## 四种方法的计算

令 $z=-10h$，按显式 Euler、后退 Euler、梯形公式、经典 RK4 的顺序，四个放大因子为

$$
\begin{aligned}
R_1&=1+z, &R_2&=\frac1{1-z},\\
R_3&=\frac{1+z/2}{1-z/2},\qquad
&R_4&=1+z+\frac{z^2}{2}+\frac{z^3}{6}+\frac{z^4}{24}.
\end{aligned}
$$

这里右端正比于 $u$，四种方法都能写成乘法递推。一般的非线性方程仍需要按前几节的算法逐步求解。

## Python 程序

取 $N=60,20,15,12,10$，用 $h=3/N$ 确保每次都计算到同一终点。`R` 是形状为 `(4,)` 的数组，`R*U[n]` 逐个分量相乘。四个终值保存在 `U[-1]` 中。

将下列代码保存为 `ex10.py` 并运行。程序输出数值表 `data`，并画出步长为 0.25 时的三条数值曲线。前三列依次是 $N,h,z$，接着四列是带符号的放大因子，最后四列是各方法在 $t=3$ 处的终值。

[下载完整程序（ode10_stepsize.py）](/downloads/ode/python/ode10_stepsize.py) · [下载本节数据（CSV）](/downloads/ode/python/ode10_stepsize.csv)

```python
import numpy as np
import matplotlib.pyplot as plt


def solve(N):
    T = 3
    h = T/N
    t = np.linspace(0, T, N+1)
    lam = -10
    z = lam*h
    # 显式 Euler、后退 Euler、梯形公式和经典 RK4
    R = np.array([1+z, 1/(1-z), (1+z/2)/(1-z/2),
                  1+z+z**2/2+z**3/6+z**4/24])
    U = np.zeros((N+1, 4))
    U[0] = 1
    for n in range(N):
        U[n+1] = R*U[n]
    return t, U, R


Ns = np.array([60, 20, 15, 12, 10])
data = np.empty((len(Ns), 11))
for i, N in enumerate(Ns):
    t, U, R = solve(N)
    h = 3/N
    data[i] = np.r_[N, h, -10*h, R, U[-1]]
print(data)

x = np.linspace(0, 3, 601)
t, U, _ = solve(12)
with plt.rc_context({
    'font.family': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.15, 0.155, 0.79, 0.77])
    ax.tick_params(direction='in', top=True, right=True, labelsize=11)
    ax.set(xticks=[0, 0.5, 1, 1.5, 2, 2.5, 3], yticks=[-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1])
    ax.set(xlim=(0, 3), ylim=(-0.2, 1))
    ax.set_xlabel('t', fontsize=13)
    ax.set_ylabel('u', fontsize=13, rotation=0, labelpad=11, va='center')
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.2)
    ax.plot(t, U[:, 1], '--+', color='#FF0000', lw=1.25,
            ms=7, mew=1.25, clip_on=False)
    ax.plot(t, U[:, 2], '-.s', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(t, U[:, 3], ':d', color='#783C9C', lw=1.25,
            mfc='white', ms=5.5, mew=1.25, clip_on=False)
    ax.legend(['Exact', 'Backward Euler', 'Trapezoidal', 'RK4'], fancybox=False, framealpha=1, loc='upper right', fontsize=10)
    plt.show()
```

## 输出结果

### 改变 Euler 方法的步长

蓝线为真解，红色加号为显式 Euler 方法的数值解。每走一步，数值解都乘以 $R=1-10h$。观察 $R$ 的符号和绝对值，就能判断曲线是否穿过零线、振幅是否衰减。

#### 步长 0.05，保持正值并衰减

![步长为 0.05 时显式 Euler 数值解从正侧趋近零](/images/ode/python/10/step-0-05.png)

此时 $R=0.5$。数值解每走一步减半，始终为正。为看清前几步，图中只画到 $t=1.5$。

#### 步长 0.15，交替衰减

![步长为 0.15 时显式 Euler 数值解正负交替并逐渐衰减](/images/ode/python/10/step-0-15.png)

此时 $R=-0.5$。振幅仍然每步减半，但符号随步数交替变化。对照同样长的时间区间 $[0,1.5]$，还能看出步长变大以后到达同一时刻所需的步数减少了。

#### 步长 0.20，等幅振荡

![步长为 0.20 时显式 Euler 数值解在正一和负一之间振荡](/images/ode/python/10/step-0-20.png)

此时 $R=-1$，恰好落在稳定区间的端点。数值解在 $1$ 和 $-1$ 之间来回跳动，到 $t=3$ 时振幅仍为 $1$。

#### 步长 0.25，振幅持续增大

![步长为 0.25 时显式 Euler 数值解振荡发散](/images/ode/python/10/step-0-25.png)

此时 $R=-1.5$，每一步的振幅都会变为上一步的 $1.5$ 倍。图中仍画到 $t=3$，纵轴范围已经明显扩大。

#### 各步长下的终点值

下表统一比较 $t=3$ 时的数值解，并补充了 $h=0.30$ 的结果。

| $N$ | $h$ | $z$ | Euler 放大因子 | Euler 终值 |
|---:|---:|---:|---:|---:|
| 60 | 0.05 | -0.5 | 0.5 | 8.67362e-19 |
| 20 | 0.15 | -1.5 | -0.5 | 9.53674e-07 |
| 15 | 0.20 | -2 | -1 | -1.00000e+00 |
| 12 | 0.25 | -2.5 | -1.5 | 1.29746e+02 |
| 10 | 0.30 | -3 | -2 | 1.02400e+03 |

取 $h=0.25$，到 $t=3$ 正好走了 12 步，故 $u_{12}=(-1.5)^{12}\approx129.7463$。真解此时仅为 $e^{-30}\approx9.36\times10^{-14}$。

### 固定步长，改换数值方法

同样取 $h=0.25$，$z=-2.5$。显式 Euler 的数值解已经发散。把另外三种方法与真解画在同一个坐标系中，可以看清它们在最初几步的差别。

![步长为 0.25 时三种稳定方法的数值解与精确解](/images/ode/python/10/comparison.png)

| 方法 | 放大因子 $R$ | 第一步绝对误差 | 终点 $u_N$ |
|---:|---:|---:|---:|
| 显式 Euler | -1.5000000 | 1.5820850 | 1.29746e+02 |
| 后退 Euler | 0.2857143 | 0.2036293 | 2.95926e-07 |
| 梯形公式 | -0.1111111 | 0.1931961 | 3.54071e-12 |
| 经典 RK4 | 0.6484375 | 0.5663525 | 5.52608e-03 |
| 真解 | 0.0820850 | 0 | 9.35762e-14 |

此时后退 Euler 的放大因子为 $2/7$，梯形公式为 $-1/9$，经典 RK4 为 $0.6484375$。三者的模都小于 1，数值表现却很不同。

- 梯形公式给出的解正负交替。若要保持真解的正性，还要对步长作进一步限制。
- 经典 RK4 第一步给出 $0.6484375$，而真解 $e^{-2.5}\approx0.082085$。即使随后一直衰减，第一步的误差也相当大。
- 把步长增大到 $0.30$，此时 $z=-3$ 已越过上一节算出的 RK4 稳定区间左端点，放大因子变为 $1.375$。

## 步长怎样选

对本题，如果要求 Euler 数值解保持正值并逐步衰减，先取 $0<h<0.1$。例如取 $h=0.05$ 时，第一步得到 $0.5$，与真解 $e^{-0.5}\approx0.60653$ 仍有明显差别。再把步长减半，用两次小步走到同一时刻，得 $0.75^2=0.5625$。

实际计算时，先用稳定区间确定步长的大致范围，再检查正性、振荡等与问题有关的性质，最后加密网格，在相同的时间点比较数值解，判断精度是否满足需要。

## 配套理论笔记

- [13 · 数值方法的绝对稳定性](/2026/12/22/ode-theory-13/)　由步长和试验方程的系数求出放大因子，判断误差会衰减、等幅传播还是增长。
- [14 · 常用单步法的稳定性分析](/2026/12/22/ode-theory-14/)　由负实轴稳定区间求临界步长，再看放大因子的符号如何决定数值解是否交替变号。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-10/)

</nav>
